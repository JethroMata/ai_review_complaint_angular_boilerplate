import { NgModule, APP_INITIALIZER } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common'; // ⭐ REQUIRED
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

// routing
import { AppRoutingModule } from './app-routing.module';

// helpers
import { JwtInterceptor, ErrorInterceptor, appInitializer } from './_helpers';
// import { fakeBackendProvider } from './_helpers';

// services
import { AccountService } from './_services';

// components
import { AppComponent } from './app.component';
import { AlertComponent } from './_components';
import { HomeComponent } from './home';
import { ComplaintComponent } from './complaint/complaint.component';
import { SuggestionComponent } from './suggestion/suggestion.component';
import { MessagesComponent } from './messages/messages.component'; // ⭐ ADD THIS

@NgModule({
  imports: [
    BrowserModule,
    CommonModule,          // ⭐ FIXES ngClass + date pipe
    ReactiveFormsModule,
    FormsModule,
    HttpClientModule,
    AppRoutingModule
  ],
  declarations: [
    AppComponent,
    AlertComponent,
    HomeComponent,
    ComplaintComponent,
    SuggestionComponent,
    MessagesComponent      // ⭐ REQUIRED
  ],
  providers: [
    {
      provide: APP_INITIALIZER,
      useFactory: appInitializer,
      multi: true,
      deps: [AccountService]
    },
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },

    // fakeBackendProvider
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }