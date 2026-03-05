import { Component } from '@angular/core';
import { ComplaintService } from '@app/_services/complaint.service';

@Component({
    selector: 'app-submit',  // <-- this is the tag you use in HTML
    templateUrl: 'complaint.component.html',
    styleUrls: ['./complaint.component.css']
})
export class ComplaintComponent {

    messageText = '';
    result: any;
    loading = false;



    constructor(private complaintService: ComplaintService) {}

    submit() {
    if (!this.messageText.trim()) return;
    this.loading = true;

    // We tell TypeScript that 'res' is a 'Complaint' object
    this.complaintService.submit(this.messageText)
        .subscribe({
            next: (res: any) => { // Using 'any' or your 'Complaint' model fixes the red line
                this.result = res;
                this.loading = false;
                
                // This will work once complaint.service.ts is saved with the new method
                this.complaintService.notifyComplaintAdded(res);
                
                this.messageText = ''; 
            },
            error: () => this.loading = false
        });
}

showBox: boolean = true;

closeBox() {
  this.showBox = false;
}
}