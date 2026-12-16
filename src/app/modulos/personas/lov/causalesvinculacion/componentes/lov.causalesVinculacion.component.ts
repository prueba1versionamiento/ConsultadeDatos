import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-causales-vinculacion',
  templateUrl: 'lov.causalesVinculacion.html',
  standalone: true,
  imports: [SharedModule]
})
export class LovCausalesVinculacionComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();

  public ltiposcausales: SelectItem[] = [{ label: '...', value: null }];

  displayLov = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperCausalVinculacion', 'LOVCAUSALVIN', false);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';

    this.consultarCatalogos();
  }

  consultar() {
    this.crearDtoConsulta();
    const consulta: Consulta = this.getConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.setCantidad(15);
    consulta.addSubquery('TperTipoCausalVinculacion', 'nombre', 'ntipocausal', 'i.pk = t.pk.ctipocausal');

    this.addConsulta(consulta);
    return consulta;
  }

  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    this.eventoCliente.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const mfiltroTipoCausal: any = { 'activo': true };
    const consultaTipoVinculacion = super.crearConsulta('TperTipoCausalVinculacion', 'Y', 't.pk', null, null, mfiltroTipoCausal);
    consultaTipoVinculacion.cantidad = 30;
    this.addConsultaCatalogos('TIPOCAUSAL', consultaTipoVinculacion, this.ltiposcausales, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  cambiaTipoCausal(event: any): any {
    if (this.mfiltros.pk_ctipocausal === undefined || this.mfiltros.pk_ctipocausal === null) {
      return;
    }
    this.consultar();
  }
}
