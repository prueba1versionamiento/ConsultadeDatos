import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-lov-bpm-tipotarea',
  templateUrl: 'lov.bpmTipoTarea.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovBpmTipoTareaComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoLov = new EventEmitter();
  displayLov = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmTareaParam', 'LOVBPMTIPOTRAMITE', false, false);
  }

  ngOnInit() {
    this.formFiltrosBase = this.formFiltros;
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  consultar() {
    this.crearDtoConsulta();
    const consulta: Consulta = this.getConsulta();
    super.consultar();
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.cmodulo = this.mcampos.cmodulo;
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();

    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk, t.ctramite, t.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TbpmTramiteParam', 'nombre', 'ntramite', 'i.pk=t.ctramite');
    this.addConsulta(consulta);
    return consulta;
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mcampos.cmodulo)) {
      this.mostrarMensajeError('MÓDULO REQUERIDO');
      return false;
    }
    return true;
  }

  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    this.eventoLov.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }
}
