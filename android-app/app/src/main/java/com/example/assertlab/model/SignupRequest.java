package com.example.assertlab.model;

import com.google.gson.annotations.SerializedName;

public class SignupRequest {
    private String email;
    private String password;
    @SerializedName("full_name")
    private String fullName;
    private int age;
    @SerializedName("is_active")
    private boolean isActive;

    public SignupRequest(String email, String password, String fullName, int age, boolean isActive) {
        this.email = email;
        this.password = password;
        this.fullName = fullName;
        this.age = age;
        this.isActive = isActive;
    }

    public SignupRequest(String email, String password, String fullName, int age) {
        this.email = email;
        this.password = password;
        this.fullName = fullName;
        this.age = age;
        this.isActive = true;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }

    public boolean isActive() {
        return isActive;
    }

    public void setActive(boolean active) {
        isActive = active;
    }
}
