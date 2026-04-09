package com.vti.service;

import com.vti.entity.Task;
import com.vti.form.TaskFormForCreating;
import com.vti.form.TaskFormForUpdating;
import java.util.List;

public interface ITaskService {
    List<Task> getAllTasks();
    Task getTaskById(Integer id);
    Task createNewTask(TaskFormForCreating form);
    Task updateTask(Integer id, TaskFormForUpdating form);
    void deleteTaskById(Integer id);
    List<Task> getTasksByUserEmail(String email);
    void deleteTasksByUserEmail(String email);
}
