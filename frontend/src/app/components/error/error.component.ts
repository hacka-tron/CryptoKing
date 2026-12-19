import { Component, OnInit } from "@angular/core";
import { NavigationStart, Router } from "@angular/router";
import { ErrorService } from "../../services/error.service";

@Component({
  selector: "app-error",
  templateUrl: "./error.component.html",
  styleUrls: ["./error.component.css"]
})
export class ErrorComponent implements OnInit {
  error: string = "";

  constructor(private errorService: ErrorService, private router: Router) {}

  ngOnInit() {
    this.errorService.postErrorMessages().subscribe(message => {
      this.error = message;
    });
    //An old error shouldn't follow the user to the next page
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.error = "";
      }
    });
  }
}
