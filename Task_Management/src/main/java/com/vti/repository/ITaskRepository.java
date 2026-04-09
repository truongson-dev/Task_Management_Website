package com.vti.repository;

import com.vti.entity.Task;
import com.vti.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ITaskRepository extends JpaRepository<Task, Integer> {
    List<Task> findByUser(User user);
    void deleteByUser(User user);
}
