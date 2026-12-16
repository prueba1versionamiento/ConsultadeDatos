import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovTransaccionesComponent } from '../../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { SelectButtonModule } from 'primeng/selectbutton';

@Component({
  selector: 'app-notas-credeb',
  templateUrl: 'notasCreDeb.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, JasperModule, SelectButtonModule]
})
export class NotasCreDebComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;

  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  public copcion = null;

  public lopciones: SelectItem[] = [{ label: 'Notas de crédito', value: 51 }, { label: 'Notas de débito', value: 50 }];

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'NOTASCREDEB', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();

    this.mfiltros.finicio = this.fechaactual;
    this.mfiltros.ffin = this.fechaactual;
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consSuc = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consSuc.cantidad = 30;
    this.addConsultaCatalogos('SUCURSAL', consSuc, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    this.ejecutarConsultaCatalogos();
  }

  public descargarReporte(): void {
    const ltransacciones = [];
    ltransacciones.push(this.copcion);

    this.jasper.encerar();
    this.jasper.nombreReporteJasper = '5/notascreditodebito_suc.jasper';
    if (this.copcion === 51) {
      this.jasper.parametros.nreporte = 'NOTAS DE CRÉDITO';
      this.jasper.nombreArchivo = 'NOTAS_CREDITO';
      ltransacciones.push(54);
    } else {
      this.jasper.parametros.nreporte = 'NOTAS DE DÉBITO';
      this.jasper.nombreArchivo = 'NOTAS_DEBITO';
    }

    // Agregar parametros
    this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
    this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
    this.jasper.parametros.csucursalrep = this.mfiltros.csucursal;
    this.jasper.parametros.cusuarionotacd = this.mfiltros.cusuario;
    this.jasper.parametros.ctransaccion = ltransacciones;

    this.jasper.agregarReporte('5/notascreditodebito.jasper');

    this.jasper.generaReporteCore();
  }

}
