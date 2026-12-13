
package com.example.employeemanagement.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.InetAddress;
import java.util.Map;

@RestController
public class ApiInfoController {

    @GetMapping("/")
    public Map<String, String> home() {

        String instanceHostname;

        try {
            instanceHostname = InetAddress.getLocalHost().getHostName();
        } catch (Exception e) {
            instanceHostname = "unknown";
        }

        return Map.of(
                "application", "Employee Management API",
                "status", "running",
                "employeesEndpoint", "/api/employees",
                "healthEndpoint", "/actuator/health",
                "instanceHostname", instanceHostname
        );
    }
}
