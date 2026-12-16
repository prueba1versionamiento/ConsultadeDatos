import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { PagTransferenciaDetalleComponent } from '../submodulos/pag._transferenciaDetalle.component';
import { PagOperacionCustodioComponent } from '../submodulos/pag._operacionCustodio.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-pagares-no-existentes',
  templateUrl: 'pagaresNoExistentes.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, LovPersonasComponent, PagTransferenciaDetalleComponent, PagOperacionCustodioComponent]
})
export class CusPagaresNoExistentesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(PagTransferenciaDetalleComponent, { static: true })
  transferenciaDetalleComponent: PagTransferenciaDetalleComponent;

  @ViewChild(PagOperacionCustodioComponent, { static: true })
  operacionesCustodioComponent: PagOperacionCustodioComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public lmotivos: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'ENVIADOCUMENTOS', false, false);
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
    this.transferenciaDetalleComponent.postQuery(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.tran === 16 && this.estaVacio(this.operacionesCustodioComponent.mcampos.obsestadodocumento)) {
      this.mostrarMensajeError('INGRESE LA OBSERVACIÓN');
      return;
    }

    this.lmantenimiento = []; // Encerar Mantenimiento

    // Los registros de la consulta se filtrar solo aquellos que tienen un valor verdader a enviar a sucursal.
    this.operacionesCustodioComponent.lregistros = this.operacionesCustodioComponent.lregistrosConsulta
      .filter(o => { return o.mdatos.enviasucursal == true || o.mdatos.enviasucursal == 1 })
      .map(o => {
        o.obsestadodocumento = this.operacionesCustodioComponent.mcampos.obsestadodocumento;
        return o;
      });

    if (this.tran == 16) {
      this.rqMantenimiento.cusuariodestino = this.operacionesCustodioComponent.mcampos.cusuario;
    }

    this.rqMantenimiento.ctipodocumento = this.operacionesCustodioComponent.mcampos.ctipodocumento;

    super.addMantenimientoPorAlias(this.operacionesCustodioComponent.alias, this.operacionesCustodioComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.transferenciaDetalleComponent.alias, this.transferenciaDetalleComponent.getMantenimiento(2));
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.operacionesCustodioComponent.postCommit(resp, this.getDtoMantenimiento(this.operacionesCustodioComponent.alias));
    this.transferenciaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.transferenciaDetalleComponent.alias));
  }


  crearDetalle(reg: any) {
    this.transferenciaDetalleComponent.crearDetalle(reg);
  }

  limpiarRegistros() {
    this.transferenciaDetalleComponent.lregistros = [];
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');
    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 50;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);

    const consultaMotivos = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 700, activo: true });
    consultaMotivos.cantidad = 20;
    this.addConsultaCatalogos('MOTIVOS', consultaMotivos, null, null, 'pk.cdetalle');

    const consultaTipoDocumento = super.crearConsulta('TcusTipoDocumento', 'Y', 't.nombre', null, null, null);
    consultaTipoDocumento.cantidad = 50;
    this.addConsultaCatalogos('TIPODOCUMENTO', consultaTipoDocumento, null, null, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (resp.MOTIVOS) {
      this.lmotivos = [{ label: '...', value: null }];
      resp.MOTIVOS.forEach(item => {
        if (item.pk.cdetalle == 'PGNE') {
          this.lmotivos.push({ label: item.nombre, value: item.pk.cdetalle });
        }
      });
    }

    if (resp.TIPODOCUMENTO) {
      resp.TIPODOCUMENTO.forEach(item => {
        if (item.pk === 'PG') {
          this.transferenciaDetalleComponent.ltipodocumentos.push({ label: item.nombre, value: item.pk });
        }
      });
    }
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
    if (this.tran == 16) {
      this.operacionesCustodioComponent.mcampos.cagenciaope = this.lagencias[1].value;
    } else {
      this.operacionesCustodioComponent.mfiltros.cagencia = this.lagencias[1].value;
    }
  }

}
