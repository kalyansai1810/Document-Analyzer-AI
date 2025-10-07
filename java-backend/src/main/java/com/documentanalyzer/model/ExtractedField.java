package com.documentanalyzer.model;

import com.fasterxml.jackson.annotation.JsonProperty;

public class ExtractedField {
    
    @JsonProperty("label")
    private String label;
    
    @JsonProperty("value")
    private String value;

    // Constructors
    public ExtractedField() {
    }

    public ExtractedField(String label, String value) {
        this.label = label;
        this.value = value;
    }

    // Getters and Setters
    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public String getValue() {
        return value;
    }

    public void setValue(String value) {
        this.value = value;
    }

    @Override
    public String toString() {
        return "ExtractedField{" +
                "label='" + label + '\'' +
                ", value='" + value + '\'' +
                '}';
    }
}