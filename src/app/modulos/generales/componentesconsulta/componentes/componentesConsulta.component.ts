import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { CodigosConsultaComponent } from './_codigosConsulta.component';
import { TransaccionesConsultaComponent } from './_transaccionesConsulta.component';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
  selector: 'app-componentes-consulta',
  templateUrl: 'componentesConsulta.html',
  standalone: true,
  imports: [SharedModule, TransaccionesConsultaComponent, CodigosConsultaComponent],
})
export class ComponentesConsultaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(CodigosConsultaComponent, { static: true })
  codConsultas: CodigosConsultaComponent;

  @ViewChild(TransaccionesConsultaComponent, { static: true })
  tranConsultas: TransaccionesConsultaComponent;

  public lcanales: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'COMPCONSULTA', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.mfiltros.pk_ccanal = 'OFI';

    this.fijarFiltrosConsulta();
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  selectRegistro(registro: any) {
    // No existe para el padre
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const conCodConsultas = this.codConsultas.crearDtoConsulta();
    this.addConsultaPorAlias(this.codConsultas.alias, conCodConsultas);

    const conTranConsultas = this.tranConsultas.crearDtoConsulta();
    this.addConsultaPorAlias(this.tranConsultas.alias, conTranConsultas);
  }

  private fijarFiltrosConsulta() {
    this.codConsultas.mfiltros.pk_ccanal = this.mfiltros.pk_ccanal;
    this.codConsultas.mfiltros.pk_cconsulta = this.mfiltros.pk_cconsulta;

    this.tranConsultas.mfiltros.pk_ccanal = this.mfiltros.pk_ccanal;
    this.tranConsultas.mfiltros.pk_cconsulta = this.mfiltros.pk_cconsulta;

    this.codConsultas.fijarFiltrosConsulta();
    this.tranConsultas.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.codConsultas.validaFiltrosRequeridos() && this.tranConsultas.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.codConsultas.postQuery(resp);
    this.tranConsultas.postQuery(resp);
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    super.addMantenimientoPorAlias(this.codConsultas.alias, this.codConsultas.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.tranConsultas.alias, this.tranConsultas.getMantenimiento(2));

    // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.codConsultas.postCommitEntityBean(resp, this.getDtoMantenimiento(this.codConsultas.alias));
    this.tranConsultas.postCommitEntityBean(resp, this.getDtoMantenimiento(this.tranConsultas.alias));
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consCanal = super.crearConsulta('TgenCanales', 'Y', 't.nombre', {}, {});
    consCanal.cantidad = 50;

    this.addConsultaCatalogos('MODCATALOGO', consCanal, this.lcanales, super.llenaListaCatalogo);

    this.ejecutarConsultaCatalogos();

  }

}
