import { Component, OnInit, AfterViewInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
  selector: 'app-lov-billetesfalsos-transferencia',
  templateUrl: 'lov.billetesFalsosTransferencia.html',
  standalone: true,
  imports: [SharedModule]
})
export class LovBilletesFalsosTransferenciaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();

  displayLov = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcajTransBilletesFalsos', 'LOVBILLETESFALSOSTRANSFERENCIA', false, false);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.consultar();
    this.rqConsulta.grabarlog = '0';
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  consultar() {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fingreso desc', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    this.addConsulta(consulta);
    super.consultar();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    this.eventoCliente.emit({ registro: evento.data });
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
  }

}
