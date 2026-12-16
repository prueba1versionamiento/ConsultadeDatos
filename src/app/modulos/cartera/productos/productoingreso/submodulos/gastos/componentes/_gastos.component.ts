import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';


@Component({
  selector: 'app-gastos',
  templateUrl: '_gastos.html',
  standalone: true,
  imports: [SharedModule],
})
export class GastosComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lmoneda: SelectItem[] = [{ label: '...', value: null }];
  public lsaldo: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarProductoGastosLiquida', 'TCARPRODUCTOGASTOSLIQUIDA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();

  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.crearNuevo();
    this.registro.activo = false;
    this.registro.automatico = false;
    this.registro.financiar = false;
    this.registro.modificable = false;
    this.registro.permitepago = false;
    this.registro.esencaje = false;
    this.registro.escertificadoaportacion = false;
    this.registro.aplicaarreglopagos = false;
    this.registro.aplicanuevassolicitudes = true;
    this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
    this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
    this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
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
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  public consultarAnterior() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.consultarAnterior();
  }

  public consultarSiguiente() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.consultarSiguiente();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csaldo, t.montodesde', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenMoneda', 'nombre', 'nmoneda', 'i.pk = t.pk.cmoneda');
    consulta.addSubquery('TmonSaldo', 'nombre', 'nsaldo', 'i.pk = t.pk.csaldo');
    consulta.cantidad = 30;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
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


}
