import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireSuperAdmin } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { readJsonBody } from "@/lib/request-json";
import { ensureDefaultServices } from "@/lib/service-directory-server";
import { serializeService } from "@/lib/serializers";
import { clearServerCache } from "@/lib/server-cache";
import Service from "@/models/Service";
import type { ServiceCategory } from "@/types";

export const runtime = "nodejs";

const serviceCategories: ServiceCategory[] = ["medical", "legal", "psychosocial", "shelter"];
const categorySet = new Set<string>(serviceCategories);
const NAME_MAX_LENGTH = 120;
const REGION_MAX_LENGTH = 80;
const DESCRIPTION_MAX_LENGTH = 500;
const HOURS_MAX_LENGTH = 120;
const CONTACT_MAX_LENGTH = 160;

type ServiceUpdateBody = {
  name?: string;
  category?: string;
  region?: string;
  latitude?: number | string;
  longitude?: number | string;
  description?: string;
  hours?: string;
  contact?: string;
  walkInAllowed?: boolean;
};
type ValidatedServiceInput = {
  name: string;
  category: ServiceCategory;
  region: string;
  latitude: number;
  longitude: number;
  description: string;
  hours: string;
  contact: string;
  walkInAllowed: boolean;
};
type ServiceValidationResult =
  | { ok: true; value: ValidatedServiceInput }
  | { ok: false; response: NextResponse };
type ServiceLookup = {
  _id?: mongoose.Types.ObjectId;
  seedId?: string;
  status: "active";
};

function serviceLookup(serviceId: string): ServiceLookup {
  if (mongoose.Types.ObjectId.isValid(serviceId)) {
    return { _id: new mongoose.Types.ObjectId(serviceId), status: "active" };
  }
  return { seedId: serviceId, status: "active" };
}

function readText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function readCoordinate(value: unknown, min: number, max: number) {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric >= min && numeric <= max ? numeric : null;
}

function validationError(message: string) {
  return NextResponse.json({ message }, { status: 400 });
}

function validateServiceBody(body: ServiceUpdateBody): ServiceValidationResult {
  const name = readText(body.name);
  const category = readText(body.category);
  const region = readText(body.region);
  const description = readText(body.description);
  const hours = readText(body.hours);
  const contact = readText(body.contact);
  const latitude = readCoordinate(body.latitude, -90, 90);
  const longitude = readCoordinate(body.longitude, -180, 180);

  if (name.length < 2) return { ok: false, response: validationError("Service name is required.") };
  if (name.length > NAME_MAX_LENGTH) return { ok: false, response: validationError("Service name must be 120 characters or fewer.") };
  if (!categorySet.has(category)) return { ok: false, response: validationError("Select a valid service category.") };
  if (region.length < 2) return { ok: false, response: validationError("Service region is required.") };
  if (region.length > REGION_MAX_LENGTH) return { ok: false, response: validationError("Service region must be 80 characters or fewer.") };
  if (description.length < 10) return { ok: false, response: validationError("Service description must be at least 10 characters.") };
  if (description.length > DESCRIPTION_MAX_LENGTH) {
    return { ok: false, response: validationError("Service description must be 500 characters or fewer.") };
  }
  if (hours.length < 2) return { ok: false, response: validationError("Service hours are required.") };
  if (hours.length > HOURS_MAX_LENGTH) return { ok: false, response: validationError("Service hours must be 120 characters or fewer.") };
  if (contact.length < 2) return { ok: false, response: validationError("Service contact details are required.") };
  if (contact.length > CONTACT_MAX_LENGTH) return { ok: false, response: validationError("Service contact must be 160 characters or fewer.") };
  if (latitude === null) return { ok: false, response: validationError("Latitude must be between -90 and 90.") };
  if (longitude === null) return { ok: false, response: validationError("Longitude must be between -180 and 180.") };

  return {
    ok: true,
    value: {
      name,
      category: category as ServiceCategory,
      region,
      latitude,
      longitude,
      description,
      hours,
      contact,
      walkInAllowed: Boolean(body.walkInAllowed),
    },
  };
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ serviceId: string }> },
) {
  return withApiTiming(request, "/api/services/[serviceId]", async () => {
    const { user, response } = await requireSuperAdmin(request);
    if (response) return response;

    try {
      await connectToDatabase();
      await ensureDefaultServices();

      const { serviceId } = await context.params;
      const parsed = await readJsonBody<ServiceUpdateBody>(request);
      if (!parsed.ok) return parsed.response;

      const validated = validateServiceBody(parsed.data);
      if (!validated.ok) return validated.response;

      const lookup = serviceLookup(serviceId);
      const result = await Service.updateOne(
        lookup,
        {
          $set: {
            ...validated.value,
            updatedBy: new mongoose.Types.ObjectId(user!.id),
          },
        },
        { runValidators: true },
      );

      if (result.matchedCount === 0) {
        return NextResponse.json({ message: "Service not found." }, { status: 404 });
      }

      const updated = await Service.findOne(lookup).lean();
      if (!updated) {
        return NextResponse.json({ message: "Service could not be loaded after update." }, { status: 500 });
      }

      clearServerCache("api:services");
      return NextResponse.json({ service: serializeService(updated) });
    } catch (error) {
      console.error(error);
      return NextResponse.json({ message: "Unable to update this service." }, { status: 500 });
    }
  });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ serviceId: string }> },
) {
  return withApiTiming(request, "/api/services/[serviceId]", async () => {
    const { user, response } = await requireSuperAdmin(request);
    if (response) return response;

    try {
      await connectToDatabase();
      await ensureDefaultServices();

      const { serviceId } = await context.params;
      const lookup = serviceLookup(serviceId);
      const service = await Service.findOne(lookup).lean();
      if (!service) {
        return NextResponse.json({ message: "Service not found." }, { status: 404 });
      }

      await Service.updateOne(
        lookup,
        {
          $set: {
            status: "deleted",
            updatedBy: new mongoose.Types.ObjectId(user!.id),
          },
        },
        { runValidators: true },
      );

      clearServerCache("api:services");
      return NextResponse.json({ service: serializeService(service) });
    } catch (error) {
      console.error(error);
      return NextResponse.json({ message: "Unable to delete this service." }, { status: 500 });
    }
  });
}
