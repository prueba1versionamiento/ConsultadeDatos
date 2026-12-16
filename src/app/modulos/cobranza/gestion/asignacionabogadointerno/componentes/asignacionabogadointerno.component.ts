import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { ChipModule } from 'primeng/chip';
import { PickListModule } from 'primeng/picklist';

@Component({
  selector: 'app-asignacion-abogadointerno',
  templateUrl: './asignacionabogadointerno.html',
  standalone: true,
  imports: [
    SharedModule, FileUploadModule, DocsTransaccionModule, LovUsuariosComponent, ChipModule, PickListModule
  ]
})
export class AsignacionAbogadoInternoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;


  public lsucursales: any[] = [];
  public lasignaciones: any[] = [];
  public lasignacionesAux: any[] = [];
  public lasignacionesOrigen: any[] = [];
  public lsucursalesAux: any[] = [];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcobPreLegal', 'TCOBPRELEGAL', false);
  }


  ngOnInit(): void {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.lasignaciones = [];
    this.lasignacionesOrigen = [];
  }

  ngAfterViewInit() {
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod === 'OK') {
      this.lsucursales = resp.SUCURSAL;
      if (this.lregistros.length > 0) {
        this.lasignacionesAux = this.lregistros.map(item => ({ label: null, value: item.pk.csucursal }));
        // Filtramos las sucursales que ya están asignadas
        this.lasignaciones = this.lsucursales.filter(item =>
          this.lasignacionesAux.some(itemSuc => item.pk.csucursal === itemSuc.value)
        );

        // Obtenemos las sucursales que no están asignadas
        this.lsucursalesAux = this.lsucursales.filter(item =>
          !this.lasignacionesAux.some(itemSuc => item.pk.csucursal === itemSuc.value)
        );
        this.lsucursales = this.lsucursalesAux;
        this.lasignacionesOrigen = [...this.lasignaciones];
      }
    }

  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csucursal', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    this.addConsulta(consulta);

    const filtroESPSucursales = {
      't.pk.csucursal': 'not in(98,99)'
    }
    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, filtroESPSucursales);
    consultaSucursal.cantidad = 1000;
    this.addConsultaPorAlias('SUCURSAL', consultaSucursal);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  consultarCatalogos(): void {
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  actualizar() {
    super.actualizar();
  }

  mostrarLovUsuarios(): void {
    //this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    this.lovUsuarios.mostrarSucursal = false;
    this.lovUsuarios.consultar();
    this.lovUsuarios.showDialog();
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npersona = reg.registro.mdatos.npersona;
      this.mcampos.cusuarioabogado = reg.registro.mdatos.cusuario;
      this.mcampos.cpersonaabogado = reg.registro.mdatos.cpersona;
      this.mfiltrosigual.pk_cpersona = reg.registro.mdatos.cpersona;
      this.mfiltrosigual.estado = 1;
      this.lasignaciones = [];
      this.lasignacionesOrigen = [];
      this.consultar();
    }
  }

  limpiar(): void {
    this.mcampos.cusuarioabogado = null;
    this.mcampos.cpersonaabogado = null;
  }

  formatearAsignacion(lasignaciones: any[]): any[] {
    return lasignaciones.map((item) => ({
      value: item.pk.csucursal,
      label: item.nombre
    }));
  }

  validaInformacion() {
    if (this.estaVacio(this.mcampos.cusuarioabogado)) {
      this.mostrarMensajeError("SELECCIONE EL USUARIO PARA ASIGNAR LAS AGENCIAS");
      return true;
    }

    if (this.lasignaciones.length <= 0) {
      this.mostrarMensajeError("ASIGNE AGENCIAS AL USUARIO SELECCIONADO");
      return true;
    }

    return false;
  }

  grabar(): void {
    let desmarcartodo: boolean = false
    if (this.validaInformacion()) {
      if (this.lasignacionesOrigen.length > 0) {
        desmarcartodo = true;
      } else {
        return;
      }
    }
    this.lmantenimiento = [];
    this.rqMantenimiento.lasignaciones = this.formatearAsignacion(this.lasignaciones);
    this.rqMantenimiento.mdatos.cusuarioabogado = this.mcampos.cusuarioabogado;
    this.rqMantenimiento.mdatos.cpersonaabogado = this.mcampos.cpersonaabogado;
    this.rqMantenimiento.mdatos.desmarcartodo = desmarcartodo;
    this.crearDtoMantenimiento();
    super.grabar({ multiplecommit: false });

  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
  }
}