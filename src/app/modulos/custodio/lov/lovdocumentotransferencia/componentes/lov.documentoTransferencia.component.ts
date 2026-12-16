import { Component, OnInit, AfterViewInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-lov-doc-transferencia',
  templateUrl: 'lov.documentoTransferencia.html',
  standalone: true,
  imports: [SharedModule]
})
export class LovDocumentoTransferenciaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();
  displayLov = false;

  public mostrarSucursal = true;

  public mostrarTipoDocumento = true;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public ltipodocumentos: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcusTransferencia', 'LOVCUSTODIOTRANSFERENCIA', false, false);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  consultar() {
    if (this.mostrarTipoDocumento == true) {
      this.rqConsulta.ctipodocumento = this.mcampos.ctipodocumento;
    }
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'LOVCUSTODIOTRANSFERENCIA';
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fingreso desc', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    this.addConsulta(consulta);
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    if (this.mostrarTipoDocumento == true) {
      if (this.estaVacio(this.mcampos.ctipodocumento)) {
        this.mostrarMensajeError("SELECCIONAR TIPO DE DOCUMENTO PARA CONSULTAR");
        return false;
      }
    }
    return super.validaFiltrosConsulta();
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

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const consSuc = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consSuc.cantidad = 30;
    this.addConsultaCatalogos('SUCURSAL', consSuc, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaTipoDocumento = super.crearConsulta('TcusTipoDocumento', 'Y', 't.nombre', null, null, null);
    consultaTipoDocumento.cantidad = 50;
    this.addConsultaCatalogos('TIPODOCUMENTO', consultaTipoDocumento, this.ltipodocumentos, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

}
