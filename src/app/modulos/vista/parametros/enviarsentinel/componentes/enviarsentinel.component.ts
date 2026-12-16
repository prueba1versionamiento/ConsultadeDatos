import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { LovTransaccionesComponent } from '@cima/modulos/generales/lov/transacciones/componentes/lov.transacciones.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-enviar-sentinel',
  templateUrl: 'enviarsentinel.html',
  standalone: true,
  imports: [SharedModule, LovModulosComponent, LovTransaccionesComponent]
})
export class EnviarSentinelComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  ltablasentinel: SelectItem[] = [{ label: '...', value: null }];
  ltablasentinelAux: any[] = [];

  public lmodulo: SelectItem[] = [{ label: '...', value: null }];
  public ltransaccion: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild('moduloselect', { static: false })
  private lovModulo: LovModulosComponent;

  @ViewChild('transaccionselect', { static: false })
  private lovtransacciones: LovTransaccionesComponent;


  @ViewChild('modulofilter', { static: false })
  private lovModulofilter: LovModulosComponent;

  @ViewChild('transaccionfilter', { static: false })
  private lovtransaccionfilter: LovTransaccionesComponent;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisEnviarSentinel', 'TVISENVIARSENTINEL', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.activo = true;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ctransaccion', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.ctransaccion = t.pk.ctransaccion');
    consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.pk.cmodulo');
    consulta.addSubquery('TvisTablaSentinel', 'nombre', 'ntabla', 'i.pk = t.ctablasentinel');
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

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaProf = super.crearConsulta('TvisTablaSentinel', 'Y', 't.nombre', {}, {});
    consultaProf.cantidad = 10;
    this.addConsultaCatalogos('TABLASENTINEL', consultaProf, this.ltablasentinel, super.llenaListaCatalogo, 'pk');

    const consultaModulo = super.crearConsulta('TgenModulo', 'Y', 't.nombre', null, { "pk": "in (select b.cmodulo from TbpmBaseConocimiento b)" }, null);
    consultaModulo.cantidad = 20;
    this.addConsultaCatalogos('LMODULOS', consultaModulo, this.lmodulo, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }


  postQueryCatalogos(resp) {
    let lparams = resp.TABLASENTINEL;
    if (lparams) {
      this.ltablasentinelAux = lparams;
    }
  }


  /* lov modulo */
  mostrarLovModulo(): void {
    this.lovModulo.isBpm = true;
    this.lovModulo.showDialog();
    if (!this.lovModulo.consulto) {
      this.lovModulo.consultar();
    }
  }

  fijarLovModuloSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nmodulo = reg.registro.nombre;
      this.registro.pk.cmodulo = reg.registro.pk;

      this.lovtransacciones.mfiltros.pk_ctransaccion = null;

      this.registro.pk.ctransaccion = null;
      this.registro.mdatos.ntransaccion = null;
      this.mostrarLovTransacciones();
    }
  }

  /*lov Transacciones*/
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog(this.registro.pk.cmodulo);
    this.lovtransacciones.consultar();
  }


  fijarLovTransaccionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.ntransaccion = reg.registro.nombre;
      this.registro.pk.cmodulo = reg.registro.pk.cmodulo;
      this.registro.pk.ctransaccion = reg.registro.pk.ctransaccion;
    }
  }


  verificarModulo(): boolean {
    let info: boolean = true;
    if (!this.estaVacio(this.registro.pk.cmodulo)) {
      info = false;
    }
    return info;
  }

  onChangeTabla(reg: any) {
    let obj = this.ltablasentinelAux.find(src => src.pk == reg.ctablasentinel);
    reg.mdatos.ntabla = obj.nombre;
  }


  /* filtros */

  mostrarLovModuloFilter(): void {
    this.lovModulofilter.isBpm = true;
    this.lovModulofilter.showDialog();
    if (!this.lovModulofilter.consulto) {
      this.lovModulofilter.consultar();
    }
  }


  fijarLovModuloSelecFilter(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nmodulo = reg.registro.nombre;
      this.mfiltros.pk_cmodulo = reg.registro.pk;

      this.lovtransaccionfilter.mfiltros.pk_ctransaccion = null;

      this.mfiltros.pk_ctransaccion = null;
      this.mcampos.ntransaccion = null;
    }
  }



  /*lov Transacciones*/
  mostrarLovTransaccionfilter(): void {
    this.lovtransaccionfilter.showDialog(this.mfiltros.pk_cmodulo);
    this.lovtransaccionfilter.consultar();
  }



  fijarLovTransaccionesFilter(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.ntransaccion = reg.registro.nombre;
      this.mfiltros.pk_ctransaccion = reg.registro.pk.ctransaccion;
    }
  }

  verificarModuloFilter(): boolean {
    let info: boolean = true;
    if (!this.estaVacio(this.mfiltros.pk_cmodulo)) {
      info = false;
    }
    return info;
  }

}
