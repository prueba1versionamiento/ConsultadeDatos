import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { filter } from 'rxjs/operators';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PipesModule } from '@cima/util/pipes/pipes.module';


@Component({
  selector: 'app-trasferencia-detalle',
  templateUrl: '_transferenciaDetalle.html',
  standalone: true,
  imports: [SharedModule, PipesModule]
})
export class TransferenciaDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formulario', { static: true }) formularioSolicitud: NgForm;
  @Input() nusuario: string = '';

  public totalN: number = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtcrTransferenciaDetalle', 'LTRANSFDETALLE', false, true);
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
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

  crearDetalle(reg: any) {
    if (reg.enviasucursal == true) {
      super.crearNuevo();
      this.registro.pk.coperacion = reg.pk;
      this.registro.mdatos.nombretarjeta = reg.nombretarjeta;
      this.registro.mdatos.numerotarjeta = reg.numerotarjeta;
      this.lregistros.push(this.registro);
    } else {
      const [objeto] = this.lregistros.filter(o => { return o.pk.coperacion == reg.pk });
      if (this.estaVacio(objeto)) {
        return;
      }
      this.registroSeleccionado = objeto;
      super.eliminar();
    }
  }

}