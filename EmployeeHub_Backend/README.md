# Employee Management API

A Spring Boot REST API for the AWS learning project: two private EC2 instances behind an internet-facing ALB, with MySQL on Amazon RDS.

## Stack
Java 17, Spring Boot 3.4.5, Maven, Spring Web, Spring Data JPA, Validation, Actuator, MySQL.

## Endpoints
| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Application status |
| GET | `/actuator/health` | Load balancer health check |
| GET | `/api/employees` | List employees |
| GET | `/api/employees/{id}` | Get one employee |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/{id}` | Update employee |
| DELETE | `/api/employees/{id}` | Delete employee |

Example POST body:
```json
{
  "firstName": "Aarav",
  "lastName": "Sharma",
  "email": "aarav.sharma@example.com",
  "department": "Engineering",
  "salary": 65000.00
}
```

## Configuration
Set these environment variables; never commit real credentials:
- `DB_URL`, e.g. `jdbc:mysql://YOUR-RDS-ENDPOINT:3306/employee_management`
- `DB_USERNAME`
- `DB_PASSWORD`
- `SERVER_PORT` (defaults to 8080)

## Local build
Requirements: JDK 17 and Maven 3.9+.
```bash
mvn clean package
```
For local execution, create a MySQL database named `employee_management`, set the environment variables in your IDE run configuration, then run:
```bash
java -jar target/employee-management-1.0.0.jar
```
Test `http://localhost:8080/`, `http://localhost:8080/actuator/health`, and `http://localhost:8080/api/employees`.

## AWS deployment plan
1. Create RDS MySQL in private subnets. Permit inbound TCP 3306 only from the app EC2 security group.
2. Configure database values securely on EC2 (we will do this together; do not put real credentials in source code).
3. Build the JAR with Maven and deploy the same artifact to both private EC2 instances.
4. Run it as a managed service on each EC2 instance.
5. Set the ALB target group to HTTP port 8080 and health path `/actuator/health`.
6. EC2 security group inbound TCP 8080 should allow only the ALB security group.

## Learning-lab note
`spring.jpa.hibernate.ddl-auto=update` is convenient for this lab because Hibernate creates/updates the table. Mature production systems normally use controlled database migrations such as Flyway or Liquibase, managed secrets, and reviewed schema changes.
