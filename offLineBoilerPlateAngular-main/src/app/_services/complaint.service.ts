import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Complaint } from '@app/_models/complaint';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ComplaintService {
    private baseUrl = `${environment.apiUrl}/complaints`;

    private complaintAddedSource = new Subject<Complaint>();
    complaintAdded$ = this.complaintAddedSource.asObservable();

    constructor(private http: HttpClient) {}

    notifyComplaintAdded(complaint: any) {
        this.complaintAddedSource.next(complaint);
    }

    submit(messageText: string) {
        return this.http.post<Complaint>(this.baseUrl, { messageText });
    }

    getAll() {
        return this.http.get<Complaint[]>(this.baseUrl);
    }
}   