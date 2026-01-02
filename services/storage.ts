
import { Complaint } from '../types';

const STORAGE_KEY = 'fixora_complaints';

export const storageService = {
  getComplaints: (): Complaint[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },
  
  saveComplaint: (complaint: Complaint) => {
    const complaints = storageService.getComplaints();
    const existingIndex = complaints.findIndex(c => c.id === complaint.id);
    
    if (existingIndex > -1) {
      complaints[existingIndex] = complaint;
    } else {
      complaints.unshift(complaint);
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  },
  
  saveComplaints: (complaints: Complaint[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  },

  deleteComplaint: (id: string) => {
    const complaints = storageService.getComplaints().filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  }
};
