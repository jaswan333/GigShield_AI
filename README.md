GigShield AI
Parametric Income Protection for Delivery Workers
1. Problem & Requirement

Gig delivery workers rely on daily earnings, but external disruptions such as heavy rain, extreme heat, pollution, or curfews can stop deliveries and cause immediate income loss.

Current insurance products do not protect gig workers from short-term earning disruptions.

GigShield AI introduces a parametric micro-insurance platform that automatically detects disruptions and provides instant income protection payouts.

The solution primarily targets delivery workers from:

Zomato

Swiggy

2. Persona-Based Scenario

Persona

Name: Arun
Age: 25
Platform: Swiggy
City: Chennai
Working Hours: 7 AM – 11 PM
Average Earnings: ₹120/hour

Scenario

Arun starts his shift at 7 PM.
At 8 PM, heavy rain begins and orders stop.
Arun cannot deliver and loses earnings.

With GigShield AI:

Weather API detects heavy rainfall.
 
System verifies Arun’s GPS location in the affected zone.

Delivery activity becomes zero.

Parametric trigger activates.

Arun receives an automatic payout for lost income.

3. Application Workflow

• Worker registers and creates a delivery profile.
• Worker selects a weekly insurance plan.
• System continuously monitors weather and disruption data.
• If a disruption occurs, the system checks worker location and delivery activity.
• If conditions match parametric triggers, a claim is automatically approved.
• Income loss is calculated and payout is sent instantly.

4. Weekly Premium Model

GigShield AI uses a micro-insurance weekly subscription model suitable for gig workers.

Example plans:

Basic Plan – ₹20/week → Max payout ₹400
Standard Plan – ₹35/week → Max payout ₹800
Premium Plan – ₹50/week → Max payout ₹1200

Premiums are dynamically adjusted based on risk level of the worker’s delivery zone.

Risk factors include:

• Historical weather patterns
• Flood-prone zones
• Pollution levels

5. Parametric Triggers

The system uses parametric insurance triggers, meaning claims are automatically activated when predefined conditions occur.

Example triggers:

Heavy Rain → Rainfall > 80 mm
Extreme Heat → Temperature > 42°C
Severe Pollution → AQI > 350

Claim conditions:

• Worker must be inside the affected zone
• Worker must be within active working hours
• Worker must not be completing deliveries during the disruption

6. Platform Choice (Web vs Mobile)

GigShield AI will be developed as a mobile-friendly Progressive Web App (PWA).

Reasons:

• Delivery workers already use smartphones
• No app installation required
• Faster deployment for prototype
• Works across Android and iOS

The system is designed to be automated, so workers do not need to frequently check the application.

7. AI / ML Integration

AI is integrated in two main components.

Premium Risk Calculation

A Random Forest model predicts the risk level of each delivery zone.

Inputs:

• Historical rainfall
• Temperature patterns
• Pollution levels

Output:

Risk score used to dynamically adjust weekly premiums.

Fraud Detection

An Isolation Forest anomaly detection model identifies suspicious claims.

Fraud detection checks:

• GPS location mismatch
• Repeated claim patterns
• Claims while delivery activity is still ongoing

8. Technology Stack

Frontend
->React.js
->Tailwind CSS

Backend
->Python FastAPI

Database
->PostgreSQL

AI / ML
->Scikit-learn
->Pandas

External APIs

Weather data:OpenWeather

Location verification:Google Maps

Payment sandbox:Razorpay

9. Development Plan

Phase 1 – System Design
Define architecture, user workflow, and prototype UI.

Phase 2 – Core Platform
Build user registration, insurance plans, disruption detection, and claim engine.

Phase 3 – AI Integration
Implement risk prediction models and fraud detection.

Phase 4 – Demo Deployment
Integrate payment sandbox and showcase automatic payouts.

10. Key Value

GigShield AI enables:

• Income protection for gig workers
• Instant parametric insurance claims
• AI-based fraud detection
• Affordable weekly micro-insurance

This platform demonstrates how AI-driven parametric insurance can protect gig economy workers in real time.