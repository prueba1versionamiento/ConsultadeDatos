import {Component, OnInit} from '@angular/core';

@Component({
  selector: 'clib-reload',
  standalone: true,
  template: ``
})
export class ReloadComponent implements OnInit {

  constructor() {}

  ngOnInit() {
    // localStorage.removeItem('jwt');
    localStorage.clear();
    location.reload();
  }

}
