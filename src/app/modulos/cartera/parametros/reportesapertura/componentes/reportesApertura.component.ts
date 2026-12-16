import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-modulos',
  templateUrl: 'reportesApertura.html',
  standalone: true,
  imports: [SharedModule],
})
export class ReportesAperturaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public ltransaccion: SelectItem[] = [{ label: '...', value: null }];

  public ltipopersona: SelectItem[] = [
    { label: '...', value: null },
    { label: 'Persona Natural', value: 'N' },
    { label: 'Persona Jurídica', value: 'J' }
  ];



  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarReportesApertura', 'REPORTESAPERTURA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_ctransaccion)) {
      this.mostrarMensajeError('TRANSACCIÓN REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.ctransaccion = this.mfiltros.pk_ctransaccion;
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }
  public ejecutarCons(event) {
    this.consultar();
  }
  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    let filtro = { pk_cmodulo: 7 }
    let filtroesp = { pk_ctransaccion: `IN(126,610,634,635)` }

    const consEstado = super.crearConsulta('TgenTransaccion', 'Y', 't.pk', filtro, filtroesp);
    consEstado.cantidad = 10;
    this.addConsultaCatalogos('TRANSACCION', consEstado, this.ltransaccion, null, 'pk');

    this.ejecutarConsultaCatalogos();
  }


  postQueryCatalogos(resp) {
    if (!this.estaVacio(resp.TRANSACCION)) {
      resp.TRANSACCION.forEach(item => {
        this.ltransaccion.push({ label: item.pk.ctransaccion + " - " + item.nombre, value: item.pk.ctransaccion });
      });
    }
  }

}
