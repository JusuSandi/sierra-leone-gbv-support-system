# Images Used in GBV Support System Homepage

This directory contains the 5 images added to the homepage as requested by your professor.

## Images Currently in Use (from existing assets)

### TypesOfSupport Component (4 images):
1. **Medical care** (`/images/gbvwoma.jpg`)
   - Shows: Woman receiving healthcare services
   - Purpose: Represents confidential medical examinations and treatment
   - Alt text: "Women receiving compassionate medical care in a safe, private healthcare setting"

2. **Legal support** (`/images/gbv officers.jpg`)
   - Shows: Law enforcement/officials providing assistance
   - Purpose: Represents access to legal aid and justice system navigation
   - Alt text: "Legal professionals providing guidance and support in a professional office setting"

3. **Psychosocial care** (`/images/gbvchild.jpg`)
   - Shows: Child receiving support services
   - Purpose: Represents counseling and trauma support
   - Alt text: "Child and counselor engaging in a supportive therapeutic conversation in a safe environment"

4. **Safe shelter** (`/images/support gbv.jpg`)
   - Shows: Supportive hands/gesture representing shelter
   - Purpose: Represents emergency and short-term housing referrals
   - Alt text: "Welcoming exterior of a safe shelter facility representing security and support"

### SupportTeaser Component (1 image):
5. **Emergency line** (`/images/stopgbv.jpg`)
   - Shows: Anti-GBV messaging symbolizing access to help
   - Purpose: Represents immediate access to emergency help line (117)
   - Alt text: "Person reaching out for help by making a phone call, representing access to emergency assistance"

## Image Selection Rationale

All selected images were chosen from existing assets to:
- Avoid potentially triggering content (avoided "women abuse.jpg")
- Represent supportive, empowering imagery
- Show diversity (includes woman, child, officials, support concepts)
- Align with the supportive nature of GBV services
- Maintain dignity and respect for survivors

## Technical Implementation

- All images use Next.js `Image` component for automatic optimization
- Images are loaded with `priority` for better LCP (Largest Contentful Paint)
- Appropriate alt text provided for accessibility
- Images display at 400x250px as specified in components
- No new files were added to avoid duplication; utilized existing assets effectively

Total: 5 images successfully integrated into homepage as requested.