import { Component, OnInit, AfterViewInit, ViewChild, Input, DoCheck, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-inv-operacion',
  templateUrl: 'inv._operacion.html',
  standalone: true,
  imports: [SharedModule]
})
export class InvOperacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formulario', { static: true }) formularioSolicitud: NgForm;

  @Output() onCrearDetalle: EventEmitter<any> = new EventEmitter();

  @Output() onLimpiarDetalle: EventEmitter<any> = new EventEmitter();

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TinvOperacionSaldo', 'OPERACIONINVENTARIO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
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

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TinvOperacion', 'nombre', 'nproducto', `i.pk = t.pk.coperacion `);
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltrosigual.pk_cbodega) || this.estaVacio(this.mcampos.cbodegadestino)) {
      this.mostrarMensajeError('SELECCIONE CAMPOS OBLIGATORIOS ANTES DE CONSULTAR');
      return false;
    }
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod == 'OK') {
      this.onLimpiarDetalle.emit();
    }

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  validaGrabar() {
    return true
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  private enviarRegistro(reg) {
    this.onCrearDetalle.emit(reg);
  }

  validaCantidadProductosEnvia(reg: any) {
    this.lregistros.forEach(registro => {
      if (registro.pk.cbodega == reg.pk.cbodega && registro.pk.coperacion == reg.pk.coperacion) {
        const cantidad = Number.parseInt(registro.mdatos.cantidadenvia);
        registro.mdatos.cantidadenvia = null;
        if (cantidad <= registro.scantidad && cantidad > 0) {
          registro.mdatos.cantidadenvia = cantidad;
        }
        this.enviarRegistro(registro);
      }
    });
    // super.selectRegistro(reg);
    // const cantidad = Number.parseInt(this.registro.mdatos.cantidadenvia);
    // this.registro.mdatos.cantidadenvia = null;
    // if (cantidad <= this.registro.scantidad && cantidad > 0) {
    //   this.registro.mdatos.cantidadenvia = cantidad;
    // }
    // this.enviarRegistro(this.registro);
    // super.actualizar();
  }

}