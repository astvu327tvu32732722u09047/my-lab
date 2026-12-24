package com.example.assertlab.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class SystemReportsResponse {
    @SerializedName("total_users")
    private int totalUsers;

    @SerializedName("active_percentage")
    private int activePercentage;

    @SerializedName("inactive_percentage")
    private int inactivePercentage;

    @SerializedName("pending_percentage")
    private int pendingPercentage;

    @SerializedName("active_count")
    private int activeCount;

    @SerializedName("inactive_count")
    private int inactiveCount;

    @SerializedName("pending_count")
    private int pendingCount;

    @SerializedName("user_growth")
    private List<MonthGrowth> userGrowth;

    public int getTotalUsers() { return totalUsers; }
    public void setTotalUsers(int totalUsers) { this.totalUsers = totalUsers; }

    public int getActivePercentage() { return activePercentage; }
    public void setActivePercentage(int activePercentage) { this.activePercentage = activePercentage; }

    public int getInactivePercentage() { return inactivePercentage; }
    public void setInactivePercentage(int inactivePercentage) { this.inactivePercentage = inactivePercentage; }

    public int getPendingPercentage() { return pendingPercentage; }
    public void setPendingPercentage(int pendingPercentage) { this.pendingPercentage = pendingPercentage; }

    public int getActiveCount() { return activeCount; }
    public void setActiveCount(int activeCount) { this.activeCount = activeCount; }

    public int getInactiveCount() { return inactiveCount; }
    public void setInactiveCount(int inactiveCount) { this.inactiveCount = inactiveCount; }

    public int getPendingCount() { return pendingCount; }
    public void setPendingCount(int pendingCount) { this.pendingCount = pendingCount; }

    public List<MonthGrowth> getUserGrowth() { return userGrowth; }
    public void setUserGrowth(List<MonthGrowth> userGrowth) { this.userGrowth = userGrowth; }

    public static class MonthGrowth {
        private String month;
        private int count;

        public String getMonth() { return month; }
        public void setMonth(String month) { this.month = month; }

        public int getCount() { return count; }
        public void setCount(int count) { this.count = count; }
    }
}
