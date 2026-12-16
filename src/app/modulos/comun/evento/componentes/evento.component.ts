import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTransaccionesComponent } from '../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-evento',
  templateUrl: 'evento.html',
  standalone: true,
  imports: [SharedModule, LovTransaccionesComponent],
})
export class EventoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisEvento', 'EVENTO', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    if (this.registro.cmodulo === undefined) {
      this.mostrarMensajeError('TRANSACCIÓN REQUERIDA');
      return;
    }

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
    if (this.mod === 5 && this.tran === 305) {
      this.entityBean = 'TvisEvento';
    }
    if (this.mod === 6 && this.tran === 204) {
      this.entityBean = 'TplaEvento';
    }
    if (this.mod === 7 && this.tran === 215) {
      this.entityBean = 'TcarEvento';
    }
    if (this.mod === 11 && this.tran === 204) {
      this.entityBean = 'TtesEvento';
    }
    if (this.mod === 42 && this.tran === 204) {
      this.entityBean = 'ToblEvento';
    }

    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo ');
    consulta.cantidad = 20;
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

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog();
  }


  /**Retorno de lov de transacciones. */
  fijarLovTransaccionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.ntransaccion = reg.registro.nombre;
      this.registro.cmodulo = reg.registro.pk.cmodulo;
      this.registro.ctransaccion = reg.registro.pk.ctransaccion;
    }
  }


}
