package com.vti.controller;

import com.vti.dto.TaskDto;
import com.vti.entity.Task;
import com.vti.form.TaskFormForCreating;
import com.vti.form.TaskFormForUpdating;
import com.vti.service.ITaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping(value = "api/v1/tasks")
@CrossOrigin("*")
public class TaskController {

    @Autowired
    private ITaskService taskService;

    @GetMapping
    public ResponseEntity<?> getAllTasks() {
        List<Task> entities = taskService.getAllTasks();
        List<TaskDto> dtos = new ArrayList<>();

        for (Task entity : entities) {
            TaskDto dto = new TaskDto();
            dto.setId(entity.getId());
            dto.setTitle(entity.getTitle());
            dto.setDescription(entity.getDescription());
            dto.setDeadline(entity.getDeadline());
            dto.setStatus(entity.getStatus());
            dto.setUrgent(entity.isUrgent());
            dto.setImportant(entity.isImportant());
            if (entity.getUser() != null) {
                dto.setUserName(entity.getUser().getName());
                dto.setUserId(entity.getUser().getId());
            }
            dtos.add(dto);
        }
        return new ResponseEntity<>(dtos, HttpStatus.OK);
    }

    @GetMapping(value = "/{id}")
    public ResponseEntity<?> getTaskById(@PathVariable(name = "id") Integer id) {
        try {
            Task entity = taskService.getTaskById(id);
            TaskDto dto = new TaskDto();
            dto.setId(entity.getId());
            dto.setTitle(entity.getTitle());
            dto.setDescription(entity.getDescription());
            dto.setDeadline(entity.getDeadline());
            dto.setStatus(entity.getStatus());
            dto.setUrgent(entity.isUrgent());
            dto.setImportant(entity.isImportant());
            if (entity.getUser() != null) {
                dto.setUserName(entity.getUser().getName());
                dto.setUserId(entity.getUser().getId());
            }
            return new ResponseEntity<>(dto, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>("Not found", HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping
    public ResponseEntity<?> createNewTask(@RequestBody TaskFormForCreating form) {
        try {
            Task entity = taskService.createNewTask(form);
            TaskDto dto = new TaskDto();
            dto.setId(entity.getId());
            dto.setTitle(entity.getTitle());
            dto.setDescription(entity.getDescription());
            dto.setDeadline(entity.getDeadline());
            dto.setStatus(entity.getStatus());
            dto.setUrgent(entity.isUrgent());
            dto.setImportant(entity.isImportant());
            if (entity.getUser() != null) {
                dto.setUserName(entity.getUser().getName());
                dto.setUserId(entity.getUser().getId());
            }
            return new ResponseEntity<>(dto, HttpStatus.CREATED);
        } catch (Exception e) {
            return new ResponseEntity<>("Error creating task", HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping(value = "/{id}")
    public ResponseEntity<?> updateTask(@PathVariable(name = "id") Integer id, @RequestBody TaskFormForUpdating form) {
        try {
            Task entity = taskService.updateTask(id, form);
            TaskDto dto = new TaskDto();
            dto.setId(entity.getId());
            dto.setTitle(entity.getTitle());
            dto.setDescription(entity.getDescription());
            dto.setDeadline(entity.getDeadline());
            dto.setStatus(entity.getStatus());
            dto.setUrgent(entity.isUrgent());
            dto.setImportant(entity.isImportant());
            if (entity.getUser() != null) {
                dto.setUserName(entity.getUser().getName());
                dto.setUserId(entity.getUser().getId());
            }
            return new ResponseEntity<>(dto, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>("Not found", HttpStatus.NOT_FOUND);
        }
    }

    @DeleteMapping(value = "/{id}")
    public ResponseEntity<?> deleteTaskById(@PathVariable(name = "id") Integer id) {
        try {
            Task entity = taskService.getTaskById(id);
            TaskDto dto = new TaskDto();
            dto.setId(entity.getId());
            dto.setTitle(entity.getTitle());
            dto.setDescription(entity.getDescription());
            dto.setDeadline(entity.getDeadline());
            dto.setStatus(entity.getStatus());
            dto.setUrgent(entity.isUrgent());
            dto.setImportant(entity.isImportant());
            if (entity.getUser() != null) {
                dto.setUserName(entity.getUser().getName());
                dto.setUserId(entity.getUser().getId());
            }

            taskService.deleteTaskById(id);
            return new ResponseEntity<>(dto, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>("Not found", HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping(value = "/user/{email}")
    public ResponseEntity<?> getTasksByUserEmail(@PathVariable(name = "email") String email) {
        try {
            List<Task> entities = taskService.getTasksByUserEmail(email);
            List<TaskDto> dtos = new ArrayList<>();
            for (Task entity : entities) {
                TaskDto dto = new TaskDto();
                dto.setId(entity.getId());
                dto.setTitle(entity.getTitle());
                dto.setDescription(entity.getDescription());
                dto.setDeadline(entity.getDeadline());
                dto.setStatus(entity.getStatus());
                dto.setUrgent(entity.isUrgent());
                dto.setImportant(entity.isImportant());
                if (entity.getUser() != null) {
                    dto.setUserName(entity.getUser().getName());
                    dto.setUserId(entity.getUser().getId());
                }
                dtos.add(dto);
            }
            return new ResponseEntity<>(dtos, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>("Error getting tasks", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @DeleteMapping(value = "/user/{email}/all")
    public ResponseEntity<?> deleteTasksByUserEmail(@PathVariable(name = "email") String email) {
        try {
            taskService.deleteTasksByUserEmail(email);
            return new ResponseEntity<>("Deleted successfully", HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>("Error deleting tasks", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
