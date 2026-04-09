package com.vti.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.vti.entity.Task;
import com.vti.entity.User;
import com.vti.form.TaskFormForCreating;
import com.vti.form.TaskFormForUpdating;
import com.vti.repository.ITaskRepository;
import com.vti.repository.IUserRepository;

@Service
public class TaskService implements ITaskService {

	@Autowired
	private ITaskRepository taskRepository;

	@Autowired
	private IUserRepository userRepository;

	@Override
	public List<Task> getAllTasks() {
		return taskRepository.findAll();
	}

	@Override
	public Task getTaskById(Integer id) {
		return taskRepository.findById(id).orElse(null);
	}

	@Override
	public Task createNewTask(TaskFormForCreating form) {
		User user = null;
		if (form.getUserId() != null) {
			user = userRepository.findById((Integer) form.getUserId()).orElse(null);
		}

		Task task = new Task();
		task.setTitle(form.getTitle());
		task.setDescription(form.getDescription());
		task.setDeadline(form.getDeadline());
		task.setStatus(form.getStatus());
		task.setUrgent(form.isUrgent());
		task.setImportant(form.isImportant());
		task.setUser(user);

		return taskRepository.save(task);
	}

	@Override
	public Task updateTask(Integer id, TaskFormForUpdating form) {
		Task task = taskRepository.findById(id).orElse(null);
		if (task == null) {
			return null;
		}

		User user = null;
		if (form.getUserId() != null) {
			user = userRepository.findById(form.getUserId()).orElse(null);
		}

		task.setTitle(form.getTitle());
		task.setDescription(form.getDescription());
		task.setDeadline(form.getDeadline());
		task.setStatus(form.getStatus());
		task.setUrgent(form.isUrgent());
		task.setImportant(form.isImportant());
		task.setUser(user);

		return taskRepository.save(task);
	}

	@Override
	public void deleteTaskById(Integer id) {
		taskRepository.deleteById(id);
	}

	@Override
	public List<Task> getTasksByUserEmail(String email) {
		User user = userRepository.findByEmail(email);
		if (user != null) {
			return taskRepository.findByUser(user);
		}
		return new java.util.ArrayList<>();
	}

	@Override
	@org.springframework.transaction.annotation.Transactional
	public void deleteTasksByUserEmail(String email) {
		User user = userRepository.findByEmail(email);
		if (user != null) {
			taskRepository.deleteByUser(user);
		}
	}
}
