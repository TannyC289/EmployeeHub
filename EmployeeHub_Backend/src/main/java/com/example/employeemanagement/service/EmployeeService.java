package com.example.employeemanagement.service;
import com.example.employeemanagement.entity.Employee;
import com.example.employeemanagement.repository.EmployeeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
@Service
public class EmployeeService {
 private final EmployeeRepository repository;
 public EmployeeService(EmployeeRepository repository){this.repository=repository;}
 public List<Employee> findAll(){return repository.findAll();}
 public Employee findById(Long id){return repository.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Employee not found: "+id));}
 public Employee create(Employee e){
  if(repository.existsByEmail(e.getEmail())) throw new ResponseStatusException(HttpStatus.CONFLICT,"Email already exists");
  e.setId(null); return repository.save(e);
 }
 public Employee update(Long id,Employee request){
  Employee e=findById(id);
  repository.findByEmail(request.getEmail()).ifPresent(match->{if(!match.getId().equals(id)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Email already used");});
  e.setFirstName(request.getFirstName());e.setLastName(request.getLastName());e.setEmail(request.getEmail());
  e.setDepartment(request.getDepartment());e.setSalary(request.getSalary());return repository.save(e);
 }
 public void delete(Long id){repository.delete(findById(id));}
}
