import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovProductoComponent } from '../../../../generales/lov/producto/componentes/lov.producto.component';
import { LovTipoProductoComponent } from '../../../../generales/lov/tipoproducto/componentes/lov.tipoProducto.component';
import { LovTransaccionesComponent } from '../../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovDocTipoDocComponent } from '../../../lov/doctipodoc/componentes/lov.docTipoDoc.component';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
  selector: 'app-doctipo-producto',
  templateUrl: 'docTipoProducto.html',
  standalone: true,
  imports: [SharedModule, LovDocTipoDocComponent, LovProductoComponent, LovTipoProductoComponent, LovTransaccionesComponent],
})
export class DocTipoProductoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovProductoComponent, { static: false })
  private lovProducto: LovProductoComponent;

  @ViewChild(LovTipoProductoComponent, { static: false })
  private lovTipoProducto: LovTipoProductoComponent;

  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  @ViewChild(LovDocTipoDocComponent, { static: false })
  private lovDocTipoDoc: LovDocTipoDocComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TdocTipoTransaccion', 'TIPODOCPRODUCTO', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.cproducto)) {
      this.mostrarMensajeError('PRODUCTO REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mfiltros.ctipoproducto)) {
      this.mostrarMensajeError('TIPO DE PRODUCTO REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mfiltros.ctransaccion)) {
      this.mostrarMensajeError('TRANSACCIÓN REQUERIDA');
      return;
    }
    super.crearNuevo();
    this.registro.cmodulo = this.mfiltros.cmodulo;
    this.registro.cproducto = this.mfiltros.cproducto;
    this.registro.ctipoproducto = this.mfiltros.ctipoproducto;
    this.registro.ctransaccion = this.mfiltros.ctransaccion;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TdocModelo', 'nombre', 'nmodelo', 'i.pk=t.pk.cmodelo');
    consulta.addSubquery('TdocTipoDocumento', 'nombre', 'ntipodocumento', 'i.pk.cmodelo=t.pk.cmodelo and i.pk.ctipodocumento=t.pk.ctipodocumento');
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltros.cproducto)) {
      this.mostrarMensajeError('PRODUCTO REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mfiltros.ctipoproducto)) {
      this.mostrarMensajeError('TIPO DE PRODUCTO REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mfiltros.ctransaccion)) {
      this.mostrarMensajeError('TRANSACCIÓN REQUERIDA');
      return;
    }
    return super.validaFiltrosRequeridos();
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

  /**Muestra lov de producto */
  mostrarLovProducto(): void {
    this.lovProducto.showDialog(null);
    this.lovProducto.consultar();
  }

  /**Retorno de lov de producto. */
  fijarLovProducto(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nproducto = reg.registro.nombre;
      this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
      this.mfiltros.cproducto = reg.registro.pk.cproducto;
    }
    this.mcampos.ntipoproducto = null;
    this.mfiltros.ctipoproducto = null;
  }

  /**Muestra lov de tipoproducto */
  mostrarLovTipoProducto(): void {
    if (this.estaVacio(this.mfiltros.cproducto)) {
      this.mostrarMensajeError('PRODUCTO REQUERIDO');
      return;
    }
    this.lovTipoProducto.showDialog(this.mfiltros.cmodulo, this.mfiltros.cproducto);
    this.lovTipoProducto.consultar();
  }

  /**Retorno de lov de tipoproducto. */
  fijarLovTipoProducto(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.ntipoproducto = reg.registro.nombre;
      this.mfiltros.ctipoproducto = reg.registro.pk.ctipoproducto;
    }
  }

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.mdesabilitaFiltros['pk_cmodulo'] = true;
    this.lovtransacciones.mfiltros.pk_cmodulo = this.mfiltros.cmodulo;
    this.lovtransacciones.consultar();
    this.lovtransacciones.showDialog();
  }

  /**Retorno de lov de transacciones. */
  fijarLovTransaccionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.ntransaccion = reg.registro.nombre;
      this.mfiltros.ctransaccion = reg.registro.pk.ctransaccion;
      this.consultar();
    }
  }

  /**Muestra lov de tipo de documento */
  mostrarLovTipoDocumento(): void {
    this.lovDocTipoDoc.showDialog();
  }

  /**Retorno de lov de tipo de documento. */
  fijarLovTipoDocumento(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nmodelo = reg.registro.mdatos.nmodelo;
      this.registro.mdatos.ntipodocumento = reg.registro.nombre;
      this.registro.cmodelo = reg.registro.pk.cmodelo;
      this.registro.ctipodocumento = reg.registro.pk.ctipodocumento;
    }
  }

}
