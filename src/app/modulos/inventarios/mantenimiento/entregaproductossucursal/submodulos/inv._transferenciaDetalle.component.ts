import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-inv-trasferencia-detalle',
  templateUrl: 'inv._transferenciaDetalle.html',
  standalone: true,
  imports: [SharedModule]
})
export class InvTransferenciaDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formulario', { static: true }) formularioSolicitud: NgForm;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TinvTransferenciaDetalle', 'LTRANSFDETALLE', false, true);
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
    consulta.cantidad = 100;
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
    const { cantidadenvia } = reg.mdatos;
    if (!this.estaVacio(cantidadenvia) && cantidadenvia > 0) {
      const [objeto] = this.lregistros.filter(o => { return o.pk.coperacion == reg.pk.coperacion && o.pk.cbodega == this.mcampos.cbodegadestino });
      if (this.estaVacio(objeto)) {
        super.crearNuevo();
        this.registro.pk.coperacion = reg.pk.coperacion;
        this.registro.pk.cbodega = this.mcampos.cbodegadestino;
        this.registro.costounitario = reg.scostounitario;
        this.registro.cantidad = cantidadenvia;
        this.registro.costototal = reg.scostounitario * cantidadenvia;
        this.registro.mdatos.cantidadenvia = cantidadenvia;
        this.registro.mdatos.nombre = reg.mdatos.nproducto;
        this.lregistros.push(this.registro);
      } else {
        super.selectRegistro(objeto);
        this.registro.costounitario = reg.scostounitario;
        this.registro.cantidad = cantidadenvia;
        this.registro.costototal = reg.scostounitario * cantidadenvia;
        this.registro.mdatos.cantidadenvia = cantidadenvia;
        super.actualizar();
      }
    } else {
      const [objeto] = this.lregistros.filter(o => { return o.pk.coperacion == reg.pk.coperacion && o.pk.cbodega == this.mcampos.cbodegadestino });
      if (this.estaVacio(objeto)) {
        return;
      }
      this.registroSeleccionado = objeto;
      super.eliminar();
    }
  }

}