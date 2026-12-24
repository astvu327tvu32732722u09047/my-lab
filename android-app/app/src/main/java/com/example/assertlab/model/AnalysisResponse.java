package com.example.assertlab.model;

import com.google.gson.annotations.SerializedName;

public class AnalysisResponse {
    private String status;
    
    @SerializedName("damage_score")
    private int damageScore;
    
    @SerializedName("damage_status")
    private String damageStatus;
    
    @SerializedName("analysis_details")
    private String analysisDetails;

    public String getStatus() {
        return status;
    }

    public int getDamageScore() {
        return damageScore;
    }

    public String getDamageStatus() {
        return damageStatus;
    }

    public String getAnalysisDetails() {
        return analysisDetails;
    }
}
