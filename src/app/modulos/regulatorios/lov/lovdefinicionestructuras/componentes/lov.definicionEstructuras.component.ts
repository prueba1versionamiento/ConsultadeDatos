import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-lov-definicion-estructuras',
  templateUrl: 'lov.definicionEstructuras.html',
  standalone: true,
  imports: [SharedModule]
})
export class LovDefinicionEstructurasComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();
  displayLov = false;

  public lRegEntidad: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TregEstructura', 'ESTRUCTURA', false, false);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
    this.consultarCatalogos();
  }

  consultar() {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cestructura', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.cantidad = 30;
    this.addConsulta(consulta);
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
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
    const mfiltrosRegEntidad: any = { 'activo': 1 };
    const consultaRegEntidad = super.crearConsulta('TregEntidad', 'Y', 't.nombre', mfiltrosRegEntidad, {});
    this.addConsultaCatalogos('ENTIDADES', consultaRegEntidad, this.lRegEntidad, this.llenarRegEntidad, 'pk', this.componentehijo);
    this.ejecutarConsultaCatalogos();
  }

  public llenarRegEntidad(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.mfiltros.pk_centidad = pLista[0].value;
  }

}
