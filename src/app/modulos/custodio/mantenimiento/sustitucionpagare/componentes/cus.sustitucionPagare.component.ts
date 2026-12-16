import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { CusTransferenciaDetalleComponent } from '../submodulos/cus._transferenciaDetalle.component';
import { CusOperacionCustodioComponent } from '../submodulos/cus._operacionCustodio.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { CusPagaresComponent } from '../submodulos/cus._pagares.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-sustitucion-pagare',
  templateUrl: 'cus.sustitucionPagare.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, LovPersonasComponent, JasperModule, CusOperacionCustodioComponent, CusTransferenciaDetalleComponent, CusPagaresComponent]
})
export class CusSustitucionPagareComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(CusTransferenciaDetalleComponent, { static: true })
  transferenciaDetalleComponent: CusTransferenciaDetalleComponent;

  @ViewChild(CusOperacionCustodioComponent, { static: true })
  operacionesCustodioComponent: CusOperacionCustodioComponent;

  @ViewChild(CusPagaresComponent, { static: true })
  pagareComponent: CusPagaresComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public linstitucionfinanciera: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'SUSTITUCIONPAGARE', false, false);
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
    this.operacionesCustodioComponent.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return this.operacionesCustodioComponent.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.operacionesCustodioComponent.postQuery(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    if (this.estaVacio(this.operacionesCustodioComponent.mcampos.cusuario)) {
      return this.mostrarMensajeError("SELECCIONE USUARIO AL QUE ENVIA");
    }

    // Los registros de la consulta se filtrar solo aquellos que tienen un valor verdader a enviar a sucursal.
    this.pagareComponent.lregistros = this.pagareComponent.lregistrosConsulta
      .filter(o => { return o.mdatos.enviasucursal == true || o.mdatos.enviasucursal == 1 });

    this.rqMantenimiento.cusuariodestino = this.operacionesCustodioComponent.mcampos.cusuario;
    this.rqMantenimiento.ctipodocumento = this.operacionesCustodioComponent.mcampos.ctipodocumento;
    this.rqMantenimiento.cinstfinanciera = this.operacionesCustodioComponent.mcampos.cinstfinanciera;

    super.addMantenimientoPorAlias(this.pagareComponent.alias, this.pagareComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.transferenciaDetalleComponent.alias, this.transferenciaDetalleComponent.getMantenimiento(2));
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.pagareComponent.postCommit(resp, this.getDtoMantenimiento(this.pagareComponent.alias));
    this.transferenciaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.transferenciaDetalleComponent.alias));
  }


  crearDetalle(reg: any) {
    this.transferenciaDetalleComponent.crearDetalle(reg);
  }

  limpiarRegistros() {
    this.transferenciaDetalleComponent.lregistros = [];
  }

  limpiarConsulta() {
    this.pagareComponent.lregistrosConsulta = [];
    this.pagareComponent.seleccionado = false;
    this.limpiarRegistros();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');
    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 50;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);

    const consultaTipoDocumento = super.crearConsulta('TcusTipoDocumento', 'Y', 't.nombre', { pk: 'PG' }, null, null);
    consultaTipoDocumento.cantidad = 50;
    this.addConsultaCatalogos('TIPODOCUMENTO', consultaTipoDocumento, this.transferenciaDetalleComponent.ltipodocumentos, super.llenaListaCatalogo, 'pk');

    const consultaEntidadFinanciera = super.crearConsulta('TcusInstitucionFinanciera', 'Y', 't.nombre', null, null);
    consultaEntidadFinanciera.cantidad = 50;
    this.addConsultaCatalogos('INSFINANCIERA', consultaEntidadFinanciera, this.linstitucionfinanciera, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.mfiltrosigual.estatuscusuariocdetalle = 'ACT';
    this.lovUsuarios.showDialog();

  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.operacionesCustodioComponent.mcampos.csucursal = reg.registro.mdatos.csucursal;
      this.operacionesCustodioComponent.mcampos.cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.csucursal = reg.registro.mdatos.csucursal;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
      this.mcampos.nsucursal = reg.registro.mdatos.nsucursal;
    }
  }

  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npersonalov = reg.registro.nombre;
      this.mcampos.cpersonalov = reg.registro.cpersona;
      this.operacionesCustodioComponent.mfiltrosigual.cpersona = reg.registro.cpersona;
      this.transferenciaDetalleComponent.mfiltrosigual.cpersona = reg.registro.cpersona;
    }
  }

  public cambiarSucursal(event: any) {
    this.fijarListaAgencias(Number(event.value));
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.label, value: reg.value.cagencia });
        }
      }
    }
    this.operacionesCustodioComponent.mcampos.cagenciaope = this.lagencias[1].value;
  }

}
