# Chapter Two: Literature Review And Theory

## 2.1 Introduction

This chapter reviews literature and theories relevant to the development of a GBV Online Support System. The system focuses on anonymous incident reporting, survivor case tracking, case management, referrals, emergency support, and resource location.

## 2.2 Gender-Based Violence Reporting

Gender-based violence reporting systems are designed to help survivors disclose incidents and access support. Traditional reporting channels may require face-to-face disclosure, repeated explanation of traumatic events, or direct contact with authorities. These barriers can discourage survivors from seeking help.

An online reporting system can reduce some of these barriers by allowing survivors to report privately, at their own pace, and without immediately revealing identity details. For this project, anonymous reporting is important because it supports confidentiality and reduces fear of stigma or retaliation.

## 2.3 Case Management Systems

Case management systems help authorized officers record, review, assign, update, and monitor cases. In GBV response work, case management must support privacy, careful access control, and clear referral pathways. A digital case dashboard improves organization by allowing officers to view submitted cases, update status, assign responsibility, add internal notes, and connect survivors to support services.

## 2.4 Referral And Support Services

GBV survivors may need medical care, legal aid, psychosocial support, shelter, police support, or emergency services. A referral system helps connect a survivor's case to the appropriate service. This project includes referral coordination so case officers can link cases to services and update referral progress.

## 2.5 Survivor-Centered Design

Survivor-centered design means the system should protect survivor choice, safety, privacy, and dignity. The system should not force disclosure of identity, should avoid unnecessary questions, and should give survivors control over what support they request. The private tracking code supports this approach by allowing a survivor to check progress without creating an account.

## 2.6 Theoretical Framework

### 2.6.1 Trauma-Informed Care Theory

Trauma-informed care emphasizes safety, trust, choice, collaboration, and empowerment. This theory supports the design of an anonymous report form, private tracking, careful language, and emergency help options.

### 2.6.2 Systems Theory

Systems theory views the platform as connected parts working together: survivor reporting, officer review, case tracking, referral services, notifications, and dashboard monitoring. Each module contributes to the overall GBV support workflow.

### 2.6.3 Technology Acceptance Theory

Technology acceptance theory suggests that users are more likely to use a system when it is useful and easy to use. This supports the need for simple navigation, readable text, clear buttons, validation messages, and fast page loading.

## 2.7 Data Input, Processing, And Validation

The system collects data through public and dashboard forms. Data input includes anonymous reports, contact queries, officer accounts, case notes, case updates, and referrals.

Data processing includes generating tracking codes, saving reports to MongoDB, updating case stages, assigning officers, creating referrals, and returning filtered dashboard data.

Validation protects data quality by checking:

- Empty required fields
- Correct email format
- Correct status/category values
- Minimum password length
- Minimum message length
- Maximum field lengths
- Valid MongoDB object IDs for update/delete actions

## 2.8 Add, Update, And Delete Operations

| Operation | Implementation |
| --- | --- |
| Add | Anonymous reports, contact queries, officers, referrals, and case notes can be added. |
| Update | Case status, officer details, query status, referral status, settings, and assignments can be updated. |
| Delete | Officer accounts can be deleted safely through soft delete by changing status to disabled. Case records are not physically deleted because GBV records must preserve case history and accountability. |

## 2.9 Summary

The literature and theories support a system that is private, survivor-centered, easy to use, and reliable for official case management. The system design follows these ideas by combining anonymous reporting, private tracking, dashboard case processing, validation, referrals, and emergency resource access.
