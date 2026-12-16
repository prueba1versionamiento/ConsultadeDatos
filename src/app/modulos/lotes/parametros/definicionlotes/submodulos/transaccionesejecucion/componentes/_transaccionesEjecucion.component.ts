import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTransaccionesComponent } from '../../../../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-transacciones-ejecucion',
  templateUrl: '_transaccionesEjecucion.html',
  standalone: true,
  imports: [SharedModule, LovTransaccionesComponent],
})
export class TransaccionesEjecucionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovTransaccionesComponent, { static: false })
  lovTransaccionesComponent: LovTransaccionesComponent;

  cmodulo: string;
  ctransaccion: string;


  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TloteTransaccion', 'LOTETRANSACCION', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {// primero crea un registro
    super.crearNuevo();
    this.registro.activo = 1;
    this.registro.pk.clote = this.mfiltros.pk_clote;
  }

  actualizar() { // Cuando doy confirmar se ejecuta
    this.registro.pk.cmodulo = this.cmodulo;
    this.registro.pk.ctransaccion = this.ctransaccion;
    this.actualizarActivo();
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    this.actualizarActivo();
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    this.setActivo(registro);
    this.cmodulo = registro.pk.cmodulo;
    this.ctransaccion = registro.pk.ctransaccion;
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.pk.ctransaccion and i.pk.cmodulo = t.pk.cmodulo');
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento() {
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  consultarCatalogos(): any {
  }

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovTransaccionesComponent.showDialog();
  }
  /**Retorno de lov de transacciones. */
  fijarLovTransaccionesSelect(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.ntransaccion = reg.registro.nombre;
      this.cmodulo = reg.registro.pk.cmodulo;
      this.ctransaccion = reg.registro.pk.ctransaccion;
    }
  }
  actualizarActivo() {
    if (this.registro.activo) {
      this.registro.activo = '1';
    } else {
      this.registro.activo = '0';
    }
  }
  setActivo(registro: any) {
    if (registro.activo === true || registro.activo === false) {
      return;
    }

    if (registro.activo === undefined || registro.activo !== '1') {
      registro.activo = false;
    } else {
      registro.activo = true;
    }
  }
}

