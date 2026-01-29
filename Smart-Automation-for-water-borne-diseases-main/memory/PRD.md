# PHEWS - Public Health Early Warning System
## Product Requirements Document

### Project Overview
AI-powered community health monitoring and early warning system for water-borne diseases across India. Premium Stripe-inspired design with distinct role-based experiences.

### User Personas
1. **Public Users** - Community members who register with zone/locality, view zone status, submit weekly check-ins
2. **Volunteers** - Field reporters with unique Volunteer ID, locked to assigned zone, submit field reports
3. **Administrators** - Health officials who view AI-processed intelligence and publish advisories (Demo: admin@phews.gov.in / admin123)

### Core Requirements
- Premium Stripe-inspired UI design
- Interactive India map with 25 circular risk zones as hero element
- AI-powered risk scoring using Random Forest (scikit-learn)
- JWT-based authentication with strict role separation
- Volunteer ID validation and zone locking
- Weekly symptom check-in system
- Rule-based health awareness chatbot
- Admin sees ONLY AI-processed outputs (no raw data)

### What's Been Implemented (January 2026)
**Admin Experience:**
- [x] Health Intelligence Command View with full-width India map
- [x] Zone Intelligence Panel (historical trends, AI factors, confidence, suggested actions)
- [x] Advisory publishing with severity levels
- [x] Emergency override with required justification

**Public Experience:**
- [x] Registration with name, zone, and locality
- [x] Zone status dashboard with confidence score and trend
- [x] Weekly symptom check-in (5 symptoms)
- [x] Health advisories for their zone
- [x] Chatbot and awareness content access

**Volunteer Experience:**
- [x] Registration with unique Volunteer ID (validated)
- [x] Locked assigned zone (cannot change)
- [x] Field report submission (affected count, risk level, water/sanitation concerns)
- [x] Reports automatically tagged to volunteer ID and zone

**Technical:**
- [x] 25 zones across India with unique risk data
- [x] Random Forest model with explainable factors
- [x] Environmental indicators (rainfall, humidity, water quality, sanitation)
- [x] Historical trend analysis per zone
- [x] AI-suggested preventive actions

### Technology Stack
- Frontend: React, Tailwind CSS, Leaflet.js, Recharts, Framer Motion
- Backend: FastAPI, scikit-learn (Random Forest), JWT auth
- Database: MongoDB
- Design: Inter font, Stripe-inspired purple (#635bff) accent

### Prioritized Backlog
**P0 - Complete** ✓
- Premium Stripe-inspired UI
- Full-width map intelligence view
- Role-based separation
- AI risk scoring with explanations

**P1 - Future Enhancements**
- SMS/Email notifications for high-risk alerts
- PDF report generation for admins
- Multi-language support (Hindi, regional)
- More Indian districts

**P2 - Nice to Have**
- Mobile app version
- Government health API integration
- Advanced ML models

### Next Tasks
1. Add SMS alerts for high-risk zones (Twilio)
2. Implement PDF report export
3. Add more granular Indian districts
4. Multi-language support
