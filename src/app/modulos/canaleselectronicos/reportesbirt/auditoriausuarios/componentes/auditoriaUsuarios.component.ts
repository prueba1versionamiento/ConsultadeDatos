import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-auditoria-usuarios',
  templateUrl: 'auditoriaUsuarios.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent]
})
export class AuditoriaUsuariosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovusuarios: LovUsuariosComponent;

  public ltipoauditoria: SelectItem[] = [{ label: '...', value: null }];
  public lestados: SelectItem[] = [{ label: '...', value: null }];
  public mostrarEstados = false;
  public mostrarFechas = false;
  public opCriterio: number;
  public idEstado: number;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'AUDITORIAUSUARIOS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.cargarOpcionEstados();
    this.ltipoauditoria.push({ label: 'HISTORIAL CAMBIO CONTRASEÑA', value: 1 });
    this.ltipoauditoria.push({ label: 'HISTORIAL CAMBIO ROLES', value: 2 });
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  consultar() {

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {

  }

  grabar(): void {
    // No tiene grabar.
  }

  public postCommit(resp: any) {
  }


  consultarCatalogos(): void {

  }

  cargarOpcionEstados() {
    this.lestados.push({ label: 'TODOS', value: 0 });
    this.lestados.push({ label: 'ACTIVOS', value: 1 });
    this.lestados.push({ label: 'INACTIVOS', value: 2 });
  }

  criterioBusqueda(idrefenrecia: any) {
    if (!this.estaVacio(idrefenrecia)) {
      switch (idrefenrecia) {
        case 1:
          this.mostrarFechas = true;
          this.mostrarEstados = false;
          break;
        case 2:
          this.mostrarFechas = false;
          this.mostrarEstados = true;
          break;
        default:
          this.mostrarFechas = false;
          this.mostrarEstados = false;
          break;
      }
    }
  }

  mostrarLovUsuarios(): void {
    this.lovusuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mfiltros.cpersonausu = reg.registro.mdatos.cpersona;
      this.mcampos.npersonausu = reg.registro.mdatos.npersona;
      this.mcampos.codusuario = reg.registro.mdatos.cusuario;
    }
  }

  reporteRegistros(): void {

    if (this.mcampos.codusuario === undefined || this.mcampos.codusuario === null) {
      this.mostrarMensajeError('SE REQUIERE DATOS DEL USUARIO');
      return;
    }

    this.jasper.parametros.codusuario = this.mcampos.codusuario;

    switch (this.opCriterio) {
      case 1:  //CAMBIO CONTRASEÑA
        this.jasper.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
        this.jasper.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);
        this.jasper.nombreReporteJasper = '2/auditoriausuariodetalle.jasper';
        this.jasper.nombreArchivo = 'HISTORIAL CAMBIO CONTRASEÑA';
        break;
      case 2:   //CAMBIO ROLES
        this.jasper.parametros.estado = this.idEstado;
        this.jasper.nombreReporteJasper = '2/auditoriausuarioroles.jasper';
        this.jasper.nombreArchivo = 'HISTORIAL CAMBIO ROLES';
        break;
      default:
        break;
    }
    this.jasper.generaReporteCore();
  }
}
