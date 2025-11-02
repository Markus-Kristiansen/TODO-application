# TODO Application - Full Stack with Hexagonal Architecture

A full-stack application using React as the frontend and Node.js as the backend. The project is using hexagonal architecture.

The purpose of why I have chosen this approach with the hexagonal architecture is to showcase the knowledge of best practices when it comes to software development. Using hexagonal architecture creates a clear separation of dependency when it comes to business logic and technical implementations. Quick explanation of the "Ports and Adapters" approach, the idea is that business logic stays independent in the center, while external concerns like HTTP and databases stay on the outside. Dependencies always point inward toward the business logic, never outward.

This way might be to over-engineer a simple application as a TODO application, but it is a best practices way of developing.

The architecture is composed of different layers:
- Domain Layer:
    - The domain layer contains the core of the application. This is only business logic with no dependencies on frameworks or external systems.
    - There are no imports from external libraries. All state changes through methods that enforce business rules.
- Application Layer:
    - This layer sits between the domain and the outside world. It orchestrates business workflows and defines contracts for what the application needs from external systems.
- Adapter Layer:
    - Adapters translates between the application's needs and external systems. They can be inbound or outbound.
    - Inbound: Handles incoming requests, for example HTTP via Express in this case.
    - Outbound: Implement ports defined by the application layer and handle persistence and external services

## How I have implemented this project
I started by reading through the pdf file with the given task of creating a TODO application.
I wanted to showcase a modern and scalable way of doing software development. I landed on hexagonal architecture as it is a great way to showcase independence, maintainability and flexibility for a development project. It might be a way to over-engineer things, but my idea was to use the knowledge I have instead of creating something super simple.

I was also going to implement cloud infrastructure using AWS. I did not have any time for this so I will explain my though process here:
My initial idea was to set up a VPC (isolated network) with subnets and security groups. Create a database in an isolated subnet and use AWS identiy provider Cognito to create a sign-up/sign-in functionality for the TODO application. This way I could also implement an API Gateway and create a RESTful API using AWS cloud. Here I could also implement a Lambda Authorizer function to enforce user-specific authentication and authorization. This way we could have multiple users sign up with AWS Cognito and create their TODO lists and have them isolated from other users. The problem for this solution was both time and money, as these components (mainly RDS) is not free resources. Using AWS I would also use CloudWatch and XRay to easily look at logs and monitoring. Looking at end-to-end tracing using XRay.
Using AWS this would not be a hexagonal project, and would have ended up more as a microservice solution. Using APIGW with Lambdas for CRUD operations and hosting the React frontend in an S3 origin bucket with CloudFront as a content delivery network, and with RDS as persistent storage.

I initially started implementing the backend using Express. I have used AI generated code to help me accelerate the development. When it comes to documentation and best practices for TypeScript and hexagonal architecture, the claude model is very good on providing code. My implementation method is to start writing the code as I want to define the initial code, but when it comes to writing standard CRUD operations I will rather go through what the AI has created than writing code that has been written thousands of times before, again. The Frontend has not been a focus area for me, so most of that code is fully AI generated. I have also used AI to create better comments in the code.

My main goal creating this application has been to showcase modern, flexible, modular, independent and maintainable way of doing a project even thought it might be overkill.


```bash
cd backend
npm install
npm run dev
```

Backend runs on http://localhost:3000

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173

The frontend is configured to proxy API requests to the backend automatically.
