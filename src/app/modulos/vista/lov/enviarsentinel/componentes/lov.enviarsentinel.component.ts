import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-enviarsentinel',
  templateUrl: 'lov.enviarsentinel.html',
  standalone: true,
  imports: [SharedModule]
})
export class LovEnviarSentinelComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoTransaccion = new EventEmitter();
  displayLov = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenTransaccion', 'LOVTRANSACCION', false, false);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    if (!this.estaVacio(this.mcampos.ctransaccion)) {
      this.mfiltrosesp.pk_ctransaccion = `in(select i.pk.ctransaccion from TvisEnviarSentinel i where i.pk.cmodulo = ${this.mfiltros.pk_cmodulo} and i.pk.ctransaccion = '${this.mcampos.ctransaccion}' and (i.validarrubro = true or i.validarrubroconcepto = true))`;
    } else {
      this.mfiltrosesp.pk_ctransaccion = `in(select i.pk.ctransaccion from TvisEnviarSentinel i where i.pk.cmodulo = ${this.mfiltros.pk_cmodulo} and (i.validarrubro = true or i.validarrubroconcepto = true))`;
    }
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.ctransaccion', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.pk.cmodulo');
    consulta.addSubquery('TvisEnviarSentinel', 'validarrubroconcepto', 'nvalidarrubroconcepto', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.ctransaccion = t.pk.ctransaccion')
    consulta.setCantidad(15);
    this.addConsulta(consulta);
    return consulta;
  }

  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    return consulta;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    this.eventoTransaccion.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog(cmodulo: any = null) {
    if (cmodulo !== undefined && cmodulo !== null) {
      this.mfiltros.pk_cmodulo = cmodulo;
    }
    this.displayLov = true;
  }

}
