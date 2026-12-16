import { AfterViewInit, Component, OnInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LovOperacionSaldoInventarioComponent } from '@cima/modulos/inventarios/lov/operacionsaldos/componentes/lov.operSaldoInventario.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-entrega-producto',
  templateUrl: 'entregaproducto.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, LovOperacionSaldoInventarioComponent, LovUsuariosComponent]
})
export class EntregaProductoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: true })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(LovOperacionSaldoInventarioComponent, { static: true })
  private lovOperSaldoInventario: LovOperacionSaldoInventarioComponent;

  public lbodega: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TinvOperacionSaldo', 'OPERACION', true, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.lovOperSaldoInventario.validarConsultaPorBodega = true;
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
    this.mcampos.cantidadventa = 0;
    this.mcampos.descripcion = "";
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    super.actualizar();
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
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cbodega desc ', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.cantidad = 1;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /** Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.tran == 20 && this.estaVacio(this.mcampos.cpersonaenvia)) {
      return this.mostrarMensajeError("ES NECESARIO SELECCIONAR USUARIO");
    }
    if (this.tran == 21 && this.estaVacio(this.mcampos.cpersonaenvia)) {
      return this.mostrarMensajeError("ES NECESARIO SELECCIONAR PERSONA");
    }
    if (this.estaVacio(this.mcampos.pk_cbodega) || this.estaVacio(this.mcampos.cantidadventa) || this.mcampos.cantidadventa === 0) {
      return this.mostrarMensajeError('VALIDAR FORMULARIO. LLENAR CAMPOS OBLIGATORIOS');
    }

    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.cantidad = this.mcampos.cantidadventa;
    this.rqMantenimiento.preciounitario = this.registro.scostounitario;
    this.rqMantenimiento.cpersona = this.mcampos.cpersonaenvia;
    this.rqMantenimiento.coperacion = this.registro.pk.coperacion;
    this.rqMantenimiento.cbodega = this.mcampos.pk_cbodega;
    this.rqMantenimiento.descripcion = this.mcampos.descripcion;

    // this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.nombre = reg.registro.nombre;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.mcampos.cpersonaenvia = reg.registro.cpersona;
      this.registro.cperonaventa = this.mcampos.cpersonaenvia;
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaBodega = super.crearConsulta('TinvBodega', 'Y', 't.nombre', {}, {}, { csucursal: this.appService.dtoServicios.mradicacion.csucursal, cagencia: this.appService.dtoServicios.mradicacion.cagencia });
    consultaBodega.cantidad = 100;
    this.addConsultaCatalogos('BODEGA', consultaBodega, this.lbodega, super.llenaListaCatalogo, 'pk', this.componentehijo, true);

    this.ejecutarConsultaCatalogos();
  }

  /**Retorno de lov de operacion de vista. */
  fijarLovOperacionInventarioSelec(reg: any): void {
    this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
    this.rqMantenimiento.coperacion = reg.registro.coperacion;
    this.mfiltrosigual.pk_cbodega = reg.registro.cbodega
    this.mfiltrosigual.pk_coperacion = Number(this.rqMantenimiento.coperacion);
    this.consultar()
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.mfiltrosigual.estatuscusuariocdetalle = 'ACT';
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cusuario = reg.registro.mdatos.cusuario;
      this.registro.mdatos.npersona = reg.registro.mdatos.npersona;
      this.mcampos.cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.cpersonaenvia = reg.registro.mdatos.cpersona;
    }
  }

  setFiltroOperacionSaldo() {
    this.lovOperSaldoInventario.mfiltrosigual.pk_cbodega = this.mcampos.pk_cbodega;
  }
}
