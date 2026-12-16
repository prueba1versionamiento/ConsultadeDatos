import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { FormControl } from "@angular/forms";
import { FirmaElectronicaComponent } from '../../firmaelectronica/componentes/firma-electronica.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-informacion-general',
  templateUrl: '_informacionGeneral.html',
  standalone: true,
  imports: [SharedModule, FirmaElectronicaComponent],
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formularioUsuario', { static: true }) formularioUsuario: NgForm;

  @Input()
  natural: BaseComponent;

  @Input()
  detalle: BaseComponent;

  @Input()
  empleado: BaseComponent;

  @Input()
  readOnly: boolean;

  @ViewChild(FirmaElectronicaComponent, { static: true })
  firmaElectronicaComponent: FirmaElectronicaComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    //super.init(this.formularioUsuario, this.route);
    super.init();
  }

  ngAfterViewInit() {
    this.formularioUsuario.form.addControl('passwordControl', new FormControl('', []));
    //this.consultar();
  }

  loadData() {
    this.consultar();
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

  public selectRegistro(registro: any) {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mfiltros.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return;
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  public postQuery(resp: any) {
    this.firmaElectronicaComponent.postQuery(resp);
  }

  public getMantenimiento(posicion: any) {
    this.rqMantenimiento.mdatos.esCambioLugarTrabajo = this.empleado.componentehijo.esCambioLugarTrabajo;
    super.addMantenimientoPorAlias(this.firmaElectronicaComponent.alias, this.firmaElectronicaComponent.getMantenimiento(1));
    const mantenimiento = super.getMantenimiento(posicion);
    return mantenimiento;
  }

  validaGrabar() {
    return super.validaGrabar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    const conFirma = this.firmaElectronicaComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.firmaElectronicaComponent.alias, conFirma);
  }

  public fijarFiltrosConsulta() {
    this.firmaElectronicaComponent.mfiltros.pk_cpersona = this.mfiltros.cpersona;
    this.firmaElectronicaComponent.fijarFiltrosConsulta();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // No existe para el padre
  }
}
