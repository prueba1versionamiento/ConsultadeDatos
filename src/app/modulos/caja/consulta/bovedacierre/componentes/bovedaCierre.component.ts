import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-boveda-cierre',
  templateUrl: 'bovedaCierre.html',
  standalone: true,
  imports: [SharedModule]
})
export class BovedaCierreComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();

  constructor(router: Router, appService: AppService) {
    // la tabla TcajBovedaDenominacion, se crea al crear la boveda por sucursal en la transaccion 4-100
    super(router, appService, 'TcajCierre', 'CONSCIERRE', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.mcampos.fcontable = this.fechaactual;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {// primero crea un registro
  }

  actualizar() { // Cuando doy confirmar se ejecuta
  }

  eliminar() {
  }

  cancelar() {
    super.cancelar();
  }


  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ftrabajo', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania=t.pk.ccompania and i.pk.csucursal=t.pk.csucursal');
    consulta.addSubquery('TgenAgencia', 'nombre', 'nagencia', 'i.pk.ccompania=t.pk.ccompania and i.pk.csucursal=t.pk.csucursal and i.pk.cagencia=t.pk.cagencia');

    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_ftrabajo = this.fechaToInteger(this.mcampos.fcontable);
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mcampos.fcontable)) {
      return false;
    }
    return true;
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
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

}
