package com.vti.service;

import com.vti.entity.User;
import java.util.List;

public interface IUserService {
    List<User> getAllUsers();
    User getUserById(Integer id);
    void deleteUserById(Integer id);
}
