GigShield AI  
Parametric Income Protection for Delivery Workers  

1. Problem & Requirement  

Delivery workers depend on daily income, but situations like heavy rain, extreme heat, pollution, or sudden restrictions can stop them from working. When that happens, they lose their earnings for that time.  

The main issue is that current insurance systems are not designed for this kind of short-term income loss. They are slow, require manual claims, and don’t fit the gig economy.  

GigShield AI is an attempt to solve this by providing a simple system where income loss is automatically detected and compensated.  

We are focusing mainly on delivery workers from platforms like:  
•Zomato  
•Swiggy  

2. Persona-Based Scenario  

Example User:  
Arun (25), Delivery Partner, Swiggy, Chennai  
Working Hours: 7 AM – 11 PM  
Average Earnings: ₹120/hour  

Scenario:  
Arun starts his shift at 7 PM. Around 8 PM, heavy rain starts   and orders stop coming in. He is unable to continue deliveries.  

Normally, he would lose income for that period.  

With GigShield AI:  
•Weather data detects heavy rain  
•System checks if Arun is in that affected area  
•It also checks whether he is active or not  
•If conditions match, the system triggers a claim  
•Arun receives compensation automatically  

3. Application Workflow  

The flow is kept simple:  

•User registers and sets up profile  
•Chooses a weekly insurance plan  
•System keeps monitoring weather and other conditions  
•When a disruption happens, it checks:  
    •location  
    •activity  
    •timing  
•If everything matches, the claim is approved automatically
•Payout is processed instantly  

The idea is to avoid manual steps as much as possible.  

4. Weekly Premium Model  

We follow a weekly model since most delivery workers earn weekly.  

Example plans:  

•Basic – ₹20/week → Coverage up to ₹400  
•Standard – ₹35/week → Coverage up to ₹800  
•Premium – ₹50/week → Coverage up to ₹1200  

Premiums are not fixed. They depend on the risk level of the worker’s area.  

Some factors considered:  

•Past weather patterns  
•Flood-prone areas  
•Pollution levels  

5. Parametric Triggers  

Instead of manual claims, we use simple rules (parametric triggers).  

For example:  

•Heavy rain → Rainfall above 80 mm  
•Extreme heat → Temperature above 42°C  
•Pollution → AQI above 350  

But just the trigger is not enough. We also check:  

•Whether the worker is actually in that zone  
•Whether they are within working hours  
•Whether they are actively delivering  

Only then the claim is approved.  

6. Platform Choice  

We are building this as a mobile-friendly web application (PWA).

Reason:  
•Delivery workers mostly use phones  
•No need to install an app  
•Easy to access and update  
•Faster to build for prototype  

The system is designed to work in the background, so users don’t need to constantly interact with it.

7. AI / ML Integration

We are using AI mainly in two areas.  

#Risk Prediction  

We use a simple model (Random Forest) to estimate how risky a particular zone is.  

This helps in deciding the premium.  
Inputs include:  

•Weather data  
•Temperature  
•Pollution  

Output:  
•A risk score (low / medium / high)  

#Fraud Detection  

We use anomaly detection (Isolation Forest) to identify suspicious claims.  

Some checks include:  
•Location mismatch  
•Too many claims in short time  
•Claims while deliveries are still happening  

This helps reduce misuse of the system.

8. Adversarial Defense & Anti-Spoofing Strategy  
Problem  

One major issue is GPS spoofing. Users can fake their location and claim payouts even when they are not actually affected.
So relying only on GPS is not enough.  

Our Approach  
We use multiple checks instead of a single signal.

1. Movement Check  
We look at how the user is moving:  
•Is the movement realistic?  
•Are there sudden jumps in location?  
Fake GPS often shows unnatural movement.  

2. Activity Check  
We check whether the user is actually working:  
•Accepting orders  
•Completing deliveries  
If there is no activity but claims are being made, it looks suspicious.  

3. Behaviour Pattern  
We compare with past behavior:  
•Usual working hours  
•Regular zones  
If something is very different, we flag it.  

4. Environmental Check  
Using weather APIs like:  
•OpenWeather  
We verify whether the disruption is actually happening in that location.

5. Group Fraud Detection  
We also check for patterns across multiple users:  
•Many claims from same area at same time  
•Sudden spike in claims  
•Similar activity patterns  
This helps in identifying coordinated fraud attempts.

Handling Flagged Cases  
We don’t directly reject claims.
Instead:

•Low risk → auto approve   
•Medium risk → re-check  
•High risk → delay or flag  

This helps ensure genuine users are not affected due to network issues or edge cases.

Key Idea
Instead of trusting only location, we trust a combination of:  
•movement  
•activity  
•behaviour  
•environment  
This makes it harder to cheat the system.

9. Technology Stack

-> Frontend  
React.js, Tailwind CSS

-> Backend  
Python FastAPI

-> Database  
PostgreSQL

-> AI/ML  
Scikit-learn, Pandas

->APIs  

Weather:  
•OpenWeather

Location:  
•Google Maps

Payments:  
•Razorpay

10. Development Plan

- Phase 1 – Design and idea  
- Phase 2 – Core features (users, plans, claims)  
- Phase 3 – AI models and fraud detection  
- Phase 4 – Demo and integration  


Key Value

GigShield AI tries to make insurance:  
•Faster  
•Automatic  
•More suitable for gig workers  

Instead of a long claim process, the system reacts in real-time and supports users when they actually need it.