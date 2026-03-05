import { Component, OnInit, OnDestroy } from '@angular/core';
import { SuggestionService } from '@app/_services/suggestion.service';
import { Suggestion } from '@app/_models/suggestion';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-suggestion',
  templateUrl: './suggestion.component.html',
  styleUrls: ['./suggestion.component.css']
})
export class SuggestionComponent implements OnInit, OnDestroy {

  isOpen = false;
  selectedSuggestion: Suggestion | null = null;

  displayedReply = '';
  typingInterval: any;

  private subscription!: Subscription;

  constructor(private suggestionService: SuggestionService) {}

  ngOnInit(): void {

    this.subscription = this.suggestionService.openSuggestion$
      .subscribe((suggestion) => {

        this.isOpen = true;
        this.selectedSuggestion = suggestion;
        this.displayedReply = '';

        // 🔥 AUTO GENERATE IF NO REPLY
        if (!suggestion.aiReply) {
          this.suggestionService.generateReply(suggestion.id)
  .subscribe((res: any) => {
    console.log("AI RESPONSE:", res); // 🔥 ADD THIS
    suggestion.aiReply = res.reply;
    this.animateReply(res.reply);
  });
        } else {
          this.animateReply(suggestion.aiReply);
        }
      });
  }

  animateReply(fullText: string) {

    let i = 0;
    this.displayedReply = '';

    clearInterval(this.typingInterval);

    this.typingInterval = setInterval(() => {
      if (i < fullText.length) {
        this.displayedReply += fullText.charAt(i);
        i++;
      } else {
        clearInterval(this.typingInterval);
      }
    }, 20);
  }

  closeBox() {
    this.isOpen = false;
    this.selectedSuggestion = null;
    clearInterval(this.typingInterval);
  }

  ngOnDestroy(): void {
    clearInterval(this.typingInterval);
    if (this.subscription) this.subscription.unsubscribe();
  }
}