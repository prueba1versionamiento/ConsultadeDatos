import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-bpm-deftarea',
  templateUrl: 'lov.bpmDefTarea.html',
  standalone: true,
  imports: [SharedModule]
})
export class LovBpmDefTareaComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoLov = new EventEmitter();
  displayLov = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmDefinicionTarea', 'LOVBPMDEFTAREA', false, false);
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

  public crearDtoConsulta(): Consulta {
    if (!this.estaVacio(this.mcampos.cmodulo)) {
      this.mfiltrosesp.pk_cbaseconocimiento = 'in(select bc.pk from TbpmBaseConocimiento bc where bc.cmodulo=' + this.mcampos.cmodulo + ')';
    }
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cbaseconocimiento, t.pk.cproceso, t.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TbpmDefinicionFlujo', 'nombre', 'nproceso', 'i.pk.cproceso=t.pk.cproceso and i.pk.cbaseconocimiento=t.pk.cbaseconocimiento');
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
