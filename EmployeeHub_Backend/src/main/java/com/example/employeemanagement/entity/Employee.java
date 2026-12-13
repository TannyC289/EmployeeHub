package com.example.employeemanagement.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Entity @Table(name="employees")
public class Employee {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @NotBlank @Column(nullable=false,length=100) private String firstName;
 @NotBlank @Column(nullable=false,length=100) private String lastName;
 @NotBlank @Email @Column(nullable=false,unique=true,length=180) private String email;
 @Column(length=100) private String department;
 @PositiveOrZero @Column(precision=12,scale=2) private BigDecimal salary;
 private LocalDateTime createdAt;
 private LocalDateTime updatedAt;
 public Employee() {}
 @PrePersist void onCreate(){createdAt=LocalDateTime.now();updatedAt=createdAt;}
 @PreUpdate void onUpdate(){updatedAt=LocalDateTime.now();}
 public Long getId(){return id;} public void setId(Long v){id=v;}
 public String getFirstName(){return firstName;} public void setFirstName(String v){firstName=v;}
 public String getLastName(){return lastName;} public void setLastName(String v){lastName=v;}
 public String getEmail(){return email;} public void setEmail(String v){email=v;}
 public String getDepartment(){return department;} public void setDepartment(String v){department=v;}
 public BigDecimal getSalary(){return salary;} public void setSalary(BigDecimal v){salary=v;}
 public LocalDateTime getCreatedAt(){return createdAt;} public LocalDateTime getUpdatedAt(){return updatedAt;}
}
