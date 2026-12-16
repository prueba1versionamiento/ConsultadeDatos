import { NgModule } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CommonModule } from '@angular/common';  

import { ButtonScrollComponent } from './componentes/button-scroll.component';

@NgModule({
  declarations: [ ButtonScrollComponent ],
  imports: [ ButtonModule, CommonModule ],
  exports: [ ButtonScrollComponent ]
})
export class ButtonScrollModule { }