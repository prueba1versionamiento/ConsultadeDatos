import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { TransferenciaDetalleComponent } from '../submodulos/_transferenciaDetalle.component';
import { TarjetasComponent } from '../submodulos/_tarjetas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PipesModule } from '@cima/util/pipes/pipes.module';

@Component({
  selector: 'app-entrega-tarjeta-sucursal',
  templateUrl: 'entregaTarjetaSucursal.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, PipesModule, TransferenciaDetalleComponent, TarjetasComponent],
})
export class EntregaTarjetaSucursalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(TransferenciaDetalleComponent, { static: true })
  transferenciaDetalleComponent: TransferenciaDetalleComponent;

  @ViewChild(TarjetasComponent, { static: true })
  tarjetasComponent: TarjetasComponent;

  @ViewChild(LovUsuariosComponent, { static: true })
  private lovUsuarios: LovUsuariosComponent;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'ABSTRACT', 'ENTREGATARJETAS', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.lovUsuarios.rqConsulta.nomostrarusuariosatm = true;
    this.lovUsuarios.mfiltros.estatuscusuariocdetalle = 'ACT';
  }

  ngAfterViewInit() {

  }

  crearNuevo() {// primero crea un registro
    super.crearNuevo();
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania; // esta ligado al usuario
  }

  actualizar() { // Cuando doy confirmar se ejecuta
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

  public crearDtoConsulta() {
    this.lconsulta = [];
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const consultaTarjeta = this.tarjetasComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.tarjetasComponent.alias, consultaTarjeta);
  }

  private fijarFiltrosConsulta() {
    this.tarjetasComponent.fijarFiltrosConsulta(); // por el momento
  }

  validaFiltrosConsulta(): boolean {
    return this.tarjetasComponent.validaFiltrosConsulta()
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.tarjetasComponent.postQuery(resp);
    this.transferenciaDetalleComponent.postQuery(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mfiltros.cusuario)) {
      this.mostrarMensajeError('USUARIO REQUERIDO');
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.cusuariodestino = this.mfiltros.cusuario;
    super.addMantenimientoPorAlias(this.tarjetasComponent.alias, this.tarjetasComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.transferenciaDetalleComponent.alias, this.transferenciaDetalleComponent.getMantenimiento(2));
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.tarjetasComponent.postCommit(resp, this.getDtoMantenimiento(this.tarjetasComponent.alias));
    this.transferenciaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.transferenciaDetalleComponent.alias));
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.tarjetasComponent.mfiltros.csucursal = reg.registro.mdatos.csucursal;
      this.mcampos.csucursal = reg.registro.mdatos.csucursal;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
      this.mcampos.nsucursal = reg.registro.mdatos.nsucursal;
    }
  }

  crearDetalle(reg: any) {
    this.transferenciaDetalleComponent.crearDetalle(reg);
  }

  limpiarRegistros() {
    this.transferenciaDetalleComponent.lregistros = [];
  }

}
