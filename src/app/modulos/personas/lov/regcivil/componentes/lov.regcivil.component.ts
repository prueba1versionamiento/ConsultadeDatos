import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-regcivil',
  templateUrl: 'lov.regcivil.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovRegCivilComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoLov = new EventEmitter();

  displayLov = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'LOVREGCIVIL', false);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);

    this.componentehijo = this;
    this.rqMantenimiento.cmodulo = 3;
    this.rqMantenimiento.ctransaccion = 60;
    this.rqMantenimiento.esobligatoriocdactilarrg = 1;
    this.rqMantenimiento.escreacionpersona = 1;
    //
    this.rqMantenimiento.esconsultadirecta = 0;
    this.mcampos.esdirecto = 0;
  }

  consultar() {
    this.rqMantenimiento.identificacionrg = this.mcampos.identificacion;
    this.rqMantenimiento.cdactilarrg = this.mcampos.cdactilar;
    if (this.mcampos.esdirecto) {
      this.rqMantenimiento.esconsultadirecta = this.mcampos.esdirecto;
    }

    super.grabar();
  }

  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    return consulta;
  }

  public postQuery(resp: any) {
  }

  public postCommit(resp: any) {
    super.postQueryEntityBean(resp);
  }

  public seleccionaRegistro(evento) {
    this.eventoLov.emit({ registro: evento.data });
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }
}
