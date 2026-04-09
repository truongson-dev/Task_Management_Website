package com.vti.controller;

import com.vti.dto.UserDto;
import com.vti.entity.User;
import com.vti.service.IUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping(value = "api/v1/users")
@CrossOrigin("*")
public class UserController {

    @Autowired
    private IUserService userService;

    @GetMapping
    public ResponseEntity<?> getAllUsers() {
        List<User> entities = userService.getAllUsers();
        List<UserDto> dtos = new ArrayList<>();

        for (User entity : entities) {
            UserDto dto = new UserDto();
            dto.setId(entity.getId());
            dto.setEmail(entity.getEmail());
            dto.setName(entity.getName());
            dtos.add(dto);
        }
        return new ResponseEntity<>(dtos, HttpStatus.OK);
    }

    @GetMapping(value = "/{id}")
    public ResponseEntity<?> getUserById(@PathVariable(name = "id") Integer id) {
        try {
            User entity = userService.getUserById(id);
            UserDto dto = new UserDto();
            dto.setId(entity.getId());
            dto.setEmail(entity.getEmail());
            dto.setName(entity.getName());
            return new ResponseEntity<>(dto, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>("Not found", HttpStatus.NOT_FOUND);
        }
    }

    @DeleteMapping(value = "/{id}")
    public ResponseEntity<?> deleteUserById(@PathVariable(name = "id") Integer id) {
        try {
            User entity = userService.getUserById(id);
            UserDto dto = new UserDto();
            dto.setId(entity.getId());
            dto.setEmail(entity.getEmail());
            dto.setName(entity.getName());

            userService.deleteUserById(id);
            return new ResponseEntity<>(dto, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>("Not found", HttpStatus.NOT_FOUND);
        }
    }
}
