// src/app/messages/messages.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ComplaintService } from '@app/_services/complaint.service';
import { SuggestionService } from '@app/_services/suggestion.service';
import { Subscription, forkJoin } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';

@Component({
  selector: 'app-messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css']
})
export class MessagesComponent implements OnInit, OnDestroy {

  messages: any[] = [];
  allMessages: any[] = [];
  
  // Modal properties
  showModal = false;
  selectedMessage: any = null;
  aiResponse = '';
  loadingAI = false;
  currentDate = new Date();

  displayedReply = '';
  typingInterval: any;

  showSuggestionModal = false;
  selectedSuggestion: any = null;

  private subscription = new Subscription();

  constructor(
    private complaintService: ComplaintService,
    private suggestionService: SuggestionService,
    private http: HttpClient
  ) {}

  // ===============================
  // INIT
  // ===============================
  ngOnInit(): void {
    this.loadAllData();

    // Listen for newly submitted complaints (live update)
    this.subscription.add(
      this.complaintService.complaintAdded$
        .subscribe((newComplaint) => {
          this.allMessages.unshift(newComplaint);
          this.messages = [...this.allMessages];
        })
    );
  }

  // ===============================
  // LOAD DATA
  // ===============================
  loadAllData(): void {
    forkJoin({
      complaints: this.complaintService.getAll(),
      suggestions: this.suggestionService.getAll()
    }).subscribe(({ complaints, suggestions }) => {
      // Merge AI replies into complaints if matched
      const processedComplaints = complaints.map(c => {
        const match = suggestions.find(s =>
          s.messageText === c.messageText &&
          Math.abs(
            new Date(s.created).getTime() -
            new Date(c.created).getTime()
          ) < 1000
        );
        return match ? { ...c, aiReply: match.aiReply, suggestionId: match.id } : c;
      });

      // Combine + sort newest first
      this.allMessages = [
        ...processedComplaints,
        ...suggestions
      ].sort((a, b) =>
        new Date(b.created).getTime() -
        new Date(a.created).getTime()
      );

      this.messages = [...this.allMessages];
    });
  }

  // ===============================
  // FILTERING
  // ===============================
  filterBy(category: string): void {
    if (category === 'all') {
      this.messages = [...this.allMessages];
      return;
    }
    this.messages = this.allMessages.filter(
      m => m.aiCategory === category
    );
  }

  // ===============================
  // OPEN MODAL FROM TABLE
  // ===============================
  openMessageModal(msg: any): void {
    this.selectedMessage = msg;
    this.showModal = true;
    this.aiResponse = '';
    
    // Check if there's already a stored AI reply for suggestions
    if (msg.aiCategory === 'Suggestion' && msg.aiReply) {
      this.aiResponse = msg.aiReply;
    } else {
      // Auto-generate response based on category
      this.generateCategoryResponse(msg);
    }
  }

  // ===============================
  // GENERATE CATEGORY-BASED RESPONSE
  // ===============================
  generateCategoryResponse(msg: any): void {
    this.loadingAI = true;
    
    let prompt = '';
    
    // Create category-specific prompts
    switch(msg.aiCategory) {
      case 'Complaint':
        prompt = `
        You are a professional customer support AI for a company. 
        A customer has submitted the following complaint:
        
        "${msg.messageText}"
        
        Please generate a professional, empathetic response that:
        1. Acknowledges their concern and apologizes sincerely
        2. Shows understanding of their frustration
        3. Provides a solution or next steps to resolve the issue
        4. Assures them that their feedback is valuable
        5. Maintains a helpful and positive tone
        
        Example response structure:
        - Start with "Dear Valued Customer,"
        - Express sincere apology
        - Address specific concern
        - Provide solution or next steps
        - End with appreciation and assurance
        
        Keep the response concise but thorough (3-5 sentences).
        `;
        break;
        
      case 'Suggestion':
        prompt = `
        You are a professional customer support AI for a company. 
        A customer has submitted the following suggestion:
        
        "${msg.messageText}"
        
        Please generate a positive, appreciative response that:
        1. Thanks them sincerely for their suggestion
        2. Acknowledges the value of their input
        3. Shows enthusiasm about implementing or considering their idea
        4. Encourages them to share more suggestions
        5. Maintains a warm and encouraging tone
        
        Example response structure:
        - Start with "Thank you for your wonderful suggestion!"
        - Express appreciation for their input
        - Acknowledge the specific suggestion
        - Show enthusiasm about the idea
        - Encourage future suggestions
        
        Keep the response warm and engaging (3-4 sentences).
        `;
        break;
        
      case 'Feedback':
        prompt = `
        You are a professional customer support AI for a company. 
        A customer has submitted the following feedback:
        
        "${msg.messageText}"
        
        Please generate a warm, appreciative response that:
        1. Thanks them sincerely for taking time to provide feedback
        2. Acknowledges their specific comments
        3. Shows how their feedback helps improve the service
        4. Encourages them to continue sharing feedback
        5. Maintains a grateful and encouraging tone
        
        Example response structure:
        - Start with "Thank you so much for your valuable feedback!"
        - Express gratitude for their input
        - Acknowledge their specific feedback
        - Explain how feedback helps improve
        - Encourage more feedback in the future
        
        Keep the response warm and appreciative (3-4 sentences).
        `;
        break;
        
      case 'Other':
      default:
        prompt = `
        You are a friendly and helpful AI assistant. 
        A user has sent the following message:
        
        "${msg.messageText}"
        
        Please generate a helpful, friendly response that:
        1. Acknowledges their message
        2. Shows willingness to help
        3. Asks clarifying questions if needed
        4. Maintains a warm and approachable tone
        
        Example for "I don't know":
        - "That's okay! What would you like to know? I'm here to help with any questions you might have about our services."
        
        Keep the response helpful and engaging (2-3 sentences).
        `;
        break;
    }

    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=AIzaSyB8vM4rR5Os3nOetFgJSU_xxKkhyMSyM6g`;

    this.http.post(API_URL, {
      contents: [{
        parts: [{ text: prompt }]
      }]
    }).subscribe({
      next: (data: any) => {
        if (data.candidates && data.candidates.length > 0) {
          this.aiResponse = data.candidates[0].content.parts[0].text;
          
          // If it's a suggestion, try to save it to the backend
          if (msg.aiCategory === 'Suggestion') {
            this.saveSuggestionReply(msg.id, this.aiResponse);
          }
        } else {
          this.aiResponse = this.getDefaultResponse(msg.aiCategory);
        }
        this.loadingAI = false;
        this.currentDate = new Date();
      },
      error: (error) => {
        console.error('Error generating AI response:', error);
        this.aiResponse = this.getDefaultResponse(msg.aiCategory);
        this.loadingAI = false;
      }
    });
  }

  // ===============================
  // SAVE SUGGESTION REPLY TO BACKEND
  // ===============================
  saveSuggestionReply(suggestionId: number, reply: string): void {
    // You'll need to create this endpoint in your backend
    this.suggestionService.saveReply(suggestionId, reply).subscribe({
      next: (res) => {
        console.log('Suggestion reply saved:', res);
        // Update the local message if needed
        if (this.selectedMessage && this.selectedMessage.id === suggestionId) {
          this.selectedMessage.aiReply = reply;
        }
      },
      error: (err) => console.error('Error saving suggestion reply:', err)
    });
  }

  // ===============================
  // DEFAULT RESPONSES FOR FALLBACK
  // ===============================
  getDefaultResponse(category: string): string {
    switch(category) {
      case 'Complaint':
        return "We sincerely apologize for your experience. Our team is looking into this matter and will reach out to you shortly with a solution. Thank you for bringing this to our attention.";
      case 'Suggestion':
        return "Thank you for your valuable suggestion! We appreciate your input and will carefully consider it as we work to improve our services.";
      case 'Feedback':
        return "Thank you so much for your feedback! We truly value hearing from our customers, and your input helps us serve you better.";
      default:
        return "Thank you for reaching out! How can we help you today? Feel free to let us know if you have any specific questions.";
    }
  }

  // ===============================
  // MODAL CONTROL
  // ===============================
  closeModal(): void {
    this.showModal = false;
    this.selectedMessage = null;
    this.aiResponse = '';
    this.loadingAI = false;
  }

  // ===============================
  // CLEANUP
  // ===============================
  ngOnDestroy(): void {
    clearInterval(this.typingInterval);
    this.subscription.unsubscribe();
  }
}